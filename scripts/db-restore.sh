#!/usr/bin/env bash
# Kalakaar DB restore — download -> verify -> decrypt -> pg_restore -> verify.
#
# Design: docs/DATABASE-BACKUP-RECOVERY-DESIGN.md §9, operator runbook:
# docs/BACKUP-SETUP.md §8.
#
# Restores ONE explicitly selected backup set into an explicitly supplied
# scratch PostgreSQL database. It never touches the source objects, never
# drops/recreates anything, and fails closed at every stage. All plaintext
# lives in a mktemp dir (mode 700) removed on exit.
#
# Required env:
#   RESTORE_DATABASE_URL   postgresql:// URL of the EMPTY scratch target.
#                          The password is moved into a 0600 PGPASSFILE —
#                          never argv, never logs.
#   RESTORE_CONFIRM        must equal the target database name exactly —
#                          the operator must type it, so a restore can't
#                          fire at an ambiguous target.
#   AGE_IDENTITY_FILE      path to the operator's age PRIVATE key file
#                          (never its contents on argv/logs).
#   R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY
#   R2_BUCKET_NAME         optional, default kalakaar-db-backups
#
# Usage:
#   bash scripts/db-restore.sh daily/kalakaar-20261214T003155Z.dump.age
#   bash scripts/db-restore.sh monthly/2026-11/kalakaar-20261128T101500Z.dump.age
#
# Optional env:
#   RESTORE_DJANGO_CHECK=1   additionally run `manage.py check` +
#                            `showmigrations` from api/ against the target
#                            (needs api/.venv and DATABASE_URL support).
set -euo pipefail

log()  { printf '[restore] %s\n' "$*"; }
die()  { printf '[restore] ERROR: %s\n' "$*" >&2; exit 1; }
need() { [ -n "${!1:-}" ] || die "required env var $1 is not set"; }

OBJECT_KEY="${1:-}"
[ -n "$OBJECT_KEY" ] || die "usage: db-restore.sh <object-key>  e.g. daily/kalakaar-20261214T003155Z.dump.age"
case "$OBJECT_KEY" in
  daily/kalakaar-*.dump.age|monthly/*/kalakaar-*.dump.age) ;;
  *) die "object key must look like daily/kalakaar-<ts>.dump.age or monthly/<YYYY-MM>/kalakaar-<ts>.dump.age" ;;
esac

need RESTORE_DATABASE_URL
need RESTORE_CONFIRM
need AGE_IDENTITY_FILE
need R2_ACCOUNT_ID
need R2_ACCESS_KEY_ID
need R2_SECRET_ACCESS_KEY

for c in aws age pg_restore psql sha256sum python3; do
  command -v "$c" >/dev/null || die "$c not found"
done
[ -f "$AGE_IDENTITY_FILE" ] || die "AGE_IDENTITY_FILE not found: $AGE_IDENTITY_FILE"
chmod 600 "$AGE_IDENTITY_FILE" 2>/dev/null || true

WORKDIR="$(mktemp -d)"
chmod 700 "$WORKDIR"
cleanup() { rm -rf "$WORKDIR"; }
trap cleanup EXIT

R2_BUCKET_NAME="${R2_BUCKET_NAME:-kalakaar-db-backups}"
export AWS_ACCESS_KEY_ID="$R2_ACCESS_KEY_ID"
export AWS_SECRET_ACCESS_KEY="$R2_SECRET_ACCESS_KEY"
export AWS_DEFAULT_REGION="${AWS_DEFAULT_REGION:-auto}"
ENDPOINT="https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com"
S3="s3://${R2_BUCKET_NAME}"

# --- 1. Download the three objects -------------------------------------------
BASENAME="$(basename "$OBJECT_KEY")"
ENC="$WORKDIR/$BASENAME"
SIDECAR="$WORKDIR/$BASENAME.sha256"
MANIFEST="$WORKDIR/$BASENAME.meta.json"

log " downloading s3://${R2_BUCKET_NAME}/${OBJECT_KEY} (+ .sha256, .meta.json)"
aws s3 cp "${S3}/${OBJECT_KEY}" "$ENC" \
  --endpoint-url "$ENDPOINT" --only-show-errors \
  || die "download of .age object failed — check key, bucket and credentials"
aws s3 cp "${S3}/${OBJECT_KEY}.sha256" "$SIDECAR" \
  --endpoint-url "$ENDPOINT" --only-show-errors \
  || die "download of .sha256 sidecar failed — set is incomplete, refusing to continue"
aws s3 cp "${S3}/${OBJECT_KEY}.meta.json" "$MANIFEST" \
  --endpoint-url "$ENDPOINT" --only-show-errors \
  || die "download of .meta.json manifest failed — set is incomplete, refusing to continue"
[ -s "$ENC" ] || die "downloaded .age object is empty"

# --- 2. Verify checksum --------------------------------------------------------
log " verifying sha256 sidecar"
( cd "$WORKDIR" && sha256sum -c "$BASENAME.sha256" ) \
  || die "checksum verification FAILED — do not restore this object"

# --- 3. Decrypt -----------------------------------------------------------------
DUMP="$WORKDIR/restore.dump"
log " decrypting with age identity (contents never logged)"
age -d -i "$AGE_IDENTITY_FILE" -o "$DUMP" "$ENC" \
  || die "age decryption failed — wrong identity file or corrupted object"
[ -s "$DUMP" ] || die "decrypted dump is empty"
[ "$(head -c 5 "$DUMP")" = "PGDMP" ] \
  || die "decrypted file lacks PGDMP magic — not a valid pg_dump custom archive"
log " decryption ok: $(stat -c %s "$DUMP") bytes"

# --- 4. Inspect TOC ---------------------------------------------------------------
log " inspecting dump TOC (pg_restore --list)"
pg_restore --list "$DUMP" > "$WORKDIR/toc.txt" \
  || die "pg_restore --list failed — dump is not a readable custom archive"
TOC_ENTRIES="$(grep -c ';' "$WORKDIR/toc.txt" || true)"
log " dump TOC: ${TOC_ENTRIES} entries"
grep -E 'TABLE DATA.*(content_consultationrequest|content_project|whatsapp_whatsappclick)' \
  "$WORKDIR/toc.txt" | sed 's/^/    /' || log "    (note: expected app tables not found in TOC)"

# --- 5. Target connection (same PGPASSFILE discipline as db-backup.sh) ----------
PGPASSFILE_PATH="$WORKDIR/pgpass"
export PGPASSFILE="$PGPASSFILE_PATH"
PG_ENV="$(python3 - "$RESTORE_DATABASE_URL" "$PGPASSFILE_PATH" <<'PY'
import sys, os, urllib.parse

url, pgpass_path = sys.argv[1], sys.argv[2]
u = urllib.parse.urlparse(url)
if u.scheme not in ("postgresql", "postgres"):
    sys.exit("RESTORE_DATABASE_URL must be a postgresql:// URL")
if not u.hostname:
    sys.exit("RESTORE_DATABASE_URL has no hostname")
query = urllib.parse.parse_qs(u.query)
def q1(key, default=""):
    vals = query.get(key) or []
    return vals[0] if vals else default
pgdatabase = urllib.parse.unquote(u.path.lstrip("/"))
if not pgdatabase:
    sys.exit("RESTORE_DATABASE_URL has no database name")
def shquote(v):
    return "'" + v.replace("'", "'\\''") + "'"
print(f"export PGHOST={shquote(u.hostname)}")
print(f"export PGPORT={shquote(str(u.port or 5432))}")
print(f"export PGDATABASE={shquote(pgdatabase)}")
print(f"export PGUSER={shquote(urllib.parse.unquote(u.username or ''))}")
print(f"export PGSSLMODE={shquote(os.environ.get('PGSSLMODE') or q1('sslmode', 'prefer'))}")
cb = q1("channel_binding")
if cb:
    print(f"export PGCHANNELBINDING={shquote(cb)}")
def pgpass_escape(v):
    return v.replace("\\", "\\\\").replace(":", "\\:")
user = urllib.parse.unquote(u.username or "")
if not user:
    sys.exit("RESTORE_DATABASE_URL has no username")
password = urllib.parse.unquote(u.password or "")
line = ":".join(pgpass_escape(x) for x in (
    u.hostname, str(u.port or 5432), pgdatabase, user, password)) + "\n"
fd = os.open(pgpass_path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, "w") as f:
    f.write(line)
PY
)" || die "failed to parse RESTORE_DATABASE_URL"
eval "$PG_ENV"
chmod 600 "$PGPASSFILE_PATH"

# --- 6. Explicit-target confirmation --------------------------------------------
ACTUAL_DB="$(psql --no-password -Atc 'select current_database()' 2>/dev/null)" \
  || die "cannot connect to target database — check RESTORE_DATABASE_URL"
[ "$ACTUAL_DB" = "$RESTORE_CONFIRM" ] \
  || die "RESTORE_CONFIRM ('$RESTORE_CONFIRM') != connected database ('$ACTUAL_DB') — refusing to restore"
log " target confirmed: database '${ACTUAL_DB}' @ ${PGHOST}:${PGPORT}"

# --- 7. Restore (non-destructive: no --clean, --exit-on-error) -------------------
log " restoring with pg_restore --no-owner --no-privileges --exit-on-error"
log " (target must be an EMPTY scratch database — this script never drops or recreates anything)"
pg_restore \
  --no-password \
  --no-owner \
  --no-privileges \
  --exit-on-error \
  --dbname="$ACTUAL_DB" \
  "$DUMP" \
  || die "pg_restore failed — the scratch DB may be partially populated; drop and recreate it manually, then retry"

# --- 8. Post-restore verification --------------------------------------------------
log " post-restore verification"
psql --no-password -v ON_ERROR_STOP=1 -At <<'SQL' || die "post-restore verification queries failed"
SELECT 'django_migrations rows: ' || count(*) FROM django_migrations;
SELECT 'expected tables present: ' || count(*) || '/5' FROM (
  SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  AND tablename IN ('django_migrations','content_consultationrequest',
                    'content_project','whatsapp_whatsappclick','auth_user')) t;
SELECT 'consultation requests: ' || count(*) FROM content_consultationrequest;
SELECT 'projects: ' || count(*) FROM content_project;
SELECT 'whatsapp clicks: ' || count(*) FROM whatsapp_whatsappclick;
SQL

if [ "${RESTORE_DJANGO_CHECK:-0}" = "1" ]; then
  if [ -x "api/.venv/bin/python" ] && [ -f "api/manage.py" ]; then
    log " running Django system check against restored DB"
    ( cd api && DATABASE_URL="$RESTORE_DATABASE_URL" .venv/bin/python manage.py check ) \
      || die "Django manage.py check failed against restored database"
    ( cd api && DATABASE_URL="$RESTORE_DATABASE_URL" .venv/bin/python manage.py showmigrations --plan | tail -5 ) \
      || log "    (showmigrations unavailable — informational only)"
  else
    log " RESTORE_DJANGO_CHECK=1 but api/.venv or api/manage.py not found — skipped"
  fi
fi

log " restore complete: ${OBJECT_KEY} -> ${ACTUAL_DB}"
log " scratch database '${ACTUAL_DB}' is left in place — drop it manually when done"
