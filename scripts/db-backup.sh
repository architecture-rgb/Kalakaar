#!/usr/bin/env bash
# Kalakaar DB backup — dump -> age-encrypt -> integrity-check -> R2 upload -> verify.
#
# Design: docs/DATABASE-BACKUP-RECOVERY-DESIGN.md
# Runs in GitHub Actions (.github/workflows/database-backup.yml) and is
# also usable locally for drills. All state lives in a mktemp dir that
# is deleted on exit; plaintext dumps are shredded right after encryption.
#
# Required env:
#   NEON_BACKUP_DATABASE_URL  postgresql:// URL for the dedicated backup_ro
#                             role, DIRECT (unpooled) Neon host. The
#                             password is moved into a 0600 PGPASSFILE and
#                             never appears in argv or logs.
#   BACKUP_AGE_RECIPIENT       age public recipient (age1...). The private
#                             identity is NEVER needed here.
#   R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY
#   R2_BUCKET_NAME             optional, default kalakaar-db-backups
# Optional env:
#   BACKUP_SKIP_UPLOAD=1       produce+validate the .age file locally only
#   BACKUP_PREFIX              object prefix, default "daily"
#   PGSSLMODE                  override; default "require" (parsed from the
#                             URL's sslmode= query param when present)
set -euo pipefail

log()  { printf '[backup] %s\n' "$*"; }
die()  { printf '[backup] ERROR: %s\n' "$*" >&2; exit 1; }
need() { [ -n "${!1:-}" ] || die "required env var $1 is not set"; }

need NEON_BACKUP_DATABASE_URL
need BACKUP_AGE_RECIPIENT

command -v pg_dump   >/dev/null || die "pg_dump not found"
command -v age       >/dev/null || die "age not found"
command -v sha256sum >/dev/null || die "sha256sum not found"
command -v python3   >/dev/null || die "python3 not found (needed to parse DATABASE_URL safely)"

WORKDIR="$(mktemp -d)"
chmod 700 "$WORKDIR"
cleanup() { rm -rf "$WORKDIR"; }
trap cleanup EXIT

# --- 1. Credentials -> PGPASSFILE (0600), never argv -------------------------
PGPASSFILE_PATH="$WORKDIR/pgpass"
export PGPASSFILE="$PGPASSFILE_PATH"

# python3 parses the URL and writes the pgpass file with proper escaping.
# Only non-secret connection parameters are exported; the password goes
# straight to the passfile. sslmode/channel_binding are honoured from the
# URL query; sslmode defaults to "require" (Neon mandates TLS).
PG_ENV="$(python3 - "$NEON_BACKUP_DATABASE_URL" "$PGPASSFILE_PATH" <<'PY'
import sys, os, urllib.parse

url, pgpass_path = sys.argv[1], sys.argv[2]
u = urllib.parse.urlparse(url)
if u.scheme not in ("postgresql", "postgres"):
    sys.exit("NEON_BACKUP_DATABASE_URL must be a postgresql:// URL")
if not u.hostname:
    sys.exit("NEON_BACKUP_DATABASE_URL has no hostname")

query = urllib.parse.parse_qs(u.query)
def q1(key, default=""):
    vals = query.get(key) or []
    return vals[0] if vals else default

pgdatabase = urllib.parse.unquote(u.path.lstrip("/"))
if not pgdatabase:
    sys.exit("NEON_BACKUP_DATABASE_URL has no database name")

def shquote(v):
    return "'" + v.replace("'", "'\\''") + "'"

print(f"export PGHOST={shquote(u.hostname)}")
print(f"export PGPORT={shquote(str(u.port or 5432))}")
print(f"export PGDATABASE={shquote(pgdatabase)}")
print(f"export PGUSER={shquote(urllib.parse.unquote(u.username or ''))}")

sslmode = os.environ.get("PGSSLMODE") or q1("sslmode", "require")
print(f"export PGSSLMODE={shquote(sslmode)}")
cb = q1("channel_binding")
if cb:
    print(f"export PGCHANNELBINDING={shquote(cb)}")

# pgpass format: host:port:db:user:password — ':' and '\\' must be escaped.
def pgpass_escape(v):
    return v.replace("\\", "\\\\").replace(":", "\\:")

user = urllib.parse.unquote(u.username or "")
if not user:
    sys.exit("NEON_BACKUP_DATABASE_URL has no username")
password = urllib.parse.unquote(u.password or "")
line = ":".join(pgpass_escape(x) for x in (u.hostname, str(u.port or 5432), pgdatabase, user, password)) + "\n"
fd = os.open(pgpass_path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, "w") as f:
    f.write(line)
PY
)" || die "failed to parse NEON_BACKUP_DATABASE_URL"
eval "$PG_ENV"
chmod 600 "$PGPASSFILE_PATH"

log " dumping ${PGDATABASE}@${PGHOST}:${PGPORT} (sslmode=${PGSSLMODE})"

# --- 2. pg_dump -Fc ----------------------------------------------------------
DUMP="$WORKDIR/dump.pgdump"
pg_dump \
  --no-password \
  --format=custom \
  --compress=9 \
  --no-owner \
  --no-privileges \
  --file="$DUMP"

[ -s "$DUMP" ] || die "pg_dump produced an empty file"
[ "$(head -c 5 "$DUMP")" = "PGDMP" ] || die "dump file lacks PGDMP magic — not a valid custom-format archive"
DUMP_BYTES="$(stat -c %s "$DUMP")"
DUMP_SHA256="$(sha256sum "$DUMP" | awk '{print $1}')"
log " dump ok: ${DUMP_BYTES} bytes, sha256=${DUMP_SHA256:0:16}…"

# --- 3. Encrypt with age (public recipient only) ------------------------------
TS="$(date -u +%Y%m%dT%H%M%SZ)"
OBJECT_KEY="${BACKUP_PREFIX:-daily}/kalakaar-${TS}.dump.age"
ENC="$WORKDIR/$(basename "$OBJECT_KEY")"
MANIFEST_NAME="$(basename "$OBJECT_KEY").meta.json"

age -r "$BACKUP_AGE_RECIPIENT" -o "$ENC" "$DUMP" \
  || die "age encryption failed"
[ -s "$ENC" ] || die "encrypted file is empty"
[ "$(head -c 19 "$ENC")" = "age-encryption.org/" ] \
  || die "encrypted file lacks the age header"
ENC_BYTES="$(stat -c %s "$ENC")"
ENC_SHA256="$(sha256sum "$ENC" | awk '{print $1}')"
sha256sum "$ENC" | awk -v n="$(basename "$ENC")" '{print $1"  "n}' > "$ENC.sha256"
log " encrypted ok: ${ENC_BYTES} bytes"

# Plaintext is no longer needed — shred before any upload step.
shred -u "$DUMP" 2>/dev/null || rm -f "$DUMP"
[ ! -e "$DUMP" ] || die "failed to remove plaintext dump"
log " plaintext dump removed"

# --- 4. Manifest (no credentials, no row data) --------------------------------
PG_DUMP_VERSION="$(pg_dump --version | awk '{print $3}')"
AGE_VERSION="$(age --version | tr -d 'v' | awk '{print $1}')"
python3 - "$MANIFEST_NAME" \
  "$TS" "$PGDATABASE" "$PGHOST" "$PG_DUMP_VERSION" "$AGE_VERSION" \
  "$OBJECT_KEY" "$ENC_BYTES" "$ENC_SHA256" "$DUMP_BYTES" "$DUMP_SHA256" \
  <<'PY' > "$WORKDIR/$MANIFEST_NAME"
import json, sys, datetime
(manifest_name, ts, db, host, pgv, agev, okey, enc_bytes, enc_sha,
 dump_bytes, dump_sha) = sys.argv[1:12]
m = {
    "backup_timestamp_utc": ts,
    "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    "database": db,
    "host_region_hint": host.split(".")[0],
    "pg_dump_version": pgv,
    "encryption": f"age v{agev} (post-quantum recipient)",
    "dump_format": "postgresql custom (-Fc), --no-owner --no-privileges",
    "object_key": okey,
    "encrypted_bytes": int(enc_bytes),
    "encrypted_sha256": enc_sha,
    "plaintext_dump_bytes": int(dump_bytes),
    "plaintext_dump_sha256": dump_sha,
}
json.dump(m, sys.stdout, indent=2)
print()
PY
log " manifest written"

# --- 5. Upload to R2 (S3-compatible) ------------------------------------------
if [ "${BACKUP_SKIP_UPLOAD:-0}" = "1" ]; then
    log " BACKUP_SKIP_UPLOAD=1 — skipping R2 upload; artifacts left in ${WORKDIR} are removed on exit"
    log " would upload: ${OBJECT_KEY} (+ .sha256, .meta.json)"
    exit 0
fi

need R2_ACCOUNT_ID
need R2_ACCESS_KEY_ID
need R2_SECRET_ACCESS_KEY
R2_BUCKET_NAME="${R2_BUCKET_NAME:-kalakaar-db-backups}"
export AWS_ACCESS_KEY_ID="$R2_ACCESS_KEY_ID"
export AWS_SECRET_ACCESS_KEY="$R2_SECRET_ACCESS_KEY"
export AWS_DEFAULT_REGION="${AWS_DEFAULT_REGION:-auto}"
ENDPOINT="https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com"

log " uploading to s3://${R2_BUCKET_NAME}/${OBJECT_KEY}"
aws s3 cp "$ENC" "s3://${R2_BUCKET_NAME}/${OBJECT_KEY}" \
  --endpoint-url "$ENDPOINT" --only-show-errors
aws s3 cp "$ENC.sha256" "s3://${R2_BUCKET_NAME}/${OBJECT_KEY}.sha256" \
  --endpoint-url "$ENDPOINT" --only-show-errors
aws s3 cp "$WORKDIR/$MANIFEST_NAME" "s3://${R2_BUCKET_NAME}/${OBJECT_KEY}.meta.json" \
  --endpoint-url "$ENDPOINT" --only-show-errors

# --- 6. Verify uploads ---------------------------------------------------------
log " verifying uploaded objects"
check_object() {
  local key="$1" local_file="$2" remote_size
  remote_size="$(aws s3api head-object --bucket "$R2_BUCKET_NAME" --key "$key" \
    --endpoint-url "$ENDPOINT" --query ContentLength --output text)"
  [ "$remote_size" = "$(stat -c %s "$local_file")" ] \
    || die "size mismatch for s3://${R2_BUCKET_NAME}/${key}: local=$(stat -c %s "$local_file") remote=${remote_size}"
}
check_object "$OBJECT_KEY" "$ENC"
check_object "${OBJECT_KEY}.sha256" "$ENC.sha256"
check_object "${OBJECT_KEY}.meta.json" "$WORKDIR/$MANIFEST_NAME"

# Independent checksum verification: download the object back and re-hash.
aws s3 cp "s3://${R2_BUCKET_NAME}/${OBJECT_KEY}" "$WORKDIR/verify.age" \
  --endpoint-url "$ENDPOINT" --only-show-errors
[ "$(sha256sum "$WORKDIR/verify.age" | awk '{print $1}')" = "$ENC_SHA256" ] \
  || die "downloaded object sha256 does not match local ciphertext"

log " backup complete and verified: ${OBJECT_KEY}"
