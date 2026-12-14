#!/usr/bin/env python3
"""Retention + monthly promotion for Kalakaar R2 database backups.

Design: docs/DATABASE-BACKUP-RECOVERY-DESIGN.md (retention §7, status §15).
Runs AFTER scripts/db-backup.sh has uploaded and verified the day's
objects. Talks to R2 only through the `aws` CLI (S3-compatible API) —
no SDK dependency. Stdlib only.

Safety model:
  * ALL listing/grouping/validation happens before ANY deletion.
  * Only COMPLETE backup sets (all three objects present) are ever
    deleted; incomplete/orphaned objects are reported, never touched.
  * The newest complete set per prefix is always retained.
  * Monthly promotion is verified before any daily deletion runs; a
    promotion failure aborts the whole run with zero deletions.
  * Deletion failures are collected and reported; the run exits non-zero
    so the workflow visibly fails, and the next run is idempotent.

Env:
  R2_ACCOUNT_ID     required — builds the S3 endpoint URL
  R2_BUCKET_NAME    optional — default kalakaar-db-backups
  AWS_*             credentials consumed by the aws CLI itself
"""

import json
import os
import re
import subprocess
import sys
import tempfile
from datetime import datetime, timedelta, timezone

BUCKET = os.environ.get("R2_BUCKET_NAME", "kalakaar-db-backups")
ACCOUNT_ID = os.environ.get("R2_ACCOUNT_ID", "")
ENDPOINT = f"https://{ACCOUNT_ID}.r2.cloudflarestorage.com" if ACCOUNT_ID else ""

KEEP_DAILY = 30
KEEP_MONTHLY = 12

DAILY_PREFIX = "daily/"
MONTHLY_PREFIX = "monthly/"

# kalakaar-YYYYMMDDTHHMMSSZ.dump.age[.sha256|.meta.json]
TS_RE = r"kalakaar-(\d{8}T\d{6}Z)\.dump\.age"
DAILY_RE = re.compile(rf"^{DAILY_PREFIX}{TS_RE}(\.sha256|\.meta\.json)?$")
MONTHLY_RE = re.compile(
    rf"^{MONTHLY_PREFIX}(\d{{4}}-\d{{2}})/{TS_RE}(\.sha256|\.meta\.json)?$"
)

SUFFIXES = {"": "age", ".sha256": "sha256", ".meta.json": "meta"}
NEEDED = frozenset(SUFFIXES.values())
TS_FMT = "%Y%m%dT%H%M%SZ"


class RetentionError(Exception):
    pass


def log(msg):
    print(f"[retention] {msg}", flush=True)


def die(msg):
    print(f"[retention] ERROR: {msg}", file=sys.stderr, flush=True)
    sys.exit(1)


def aws(*args):
    """Run the aws CLI against the R2 endpoint. Raises RetentionError."""
    cmd = ["aws", *args, "--endpoint-url", ENDPOINT]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    except (OSError, subprocess.TimeoutExpired) as exc:
        raise RetentionError(f"aws invocation failed: {exc}") from exc
    if proc.returncode != 0:
        err = (proc.stderr or "").strip().splitlines()
        tail = err[-1] if err else f"exit {proc.returncode}"
        raise RetentionError(f"aws {' '.join(args[:2])} failed: {tail}")
    return proc.stdout


def aws_json(*args):
    try:
        return json.loads(aws(*args, "--output", "json"))
    except json.JSONDecodeError as exc:
        raise RetentionError(f"aws returned non-JSON output: {exc}") from exc


def list_keys(prefix):
    """Paginated ListObjectsV2 — every page is consumed."""
    keys, token = [], None
    while True:
        args = [
            "s3api", "list-objects-v2",
            "--bucket", BUCKET,
            "--prefix", prefix,
            "--max-keys", "1000",
        ]
        if token:
            args += ["--starting-token", token]
        page = aws_json(*args)
        keys.extend(o["Key"] for o in page.get("Contents", []))
        if not page.get("IsTruncated"):
            return keys
        token = page.get("NextContinuationToken")
        if not token:
            return keys


def head_size(key):
    out = aws(
        "s3api", "head-object",
        "--bucket", BUCKET, "--key", key,
        "--query", "ContentLength", "--output", "text",
    )
    return int(out.strip())


def parse_ts(ts):
    return datetime.strptime(ts, TS_FMT).replace(tzinfo=timezone.utc)


def utcnow():
    """Current UTC time; BACKUP_NOW env override exists for tests only."""
    override = os.environ.get("BACKUP_NOW")
    if override:
        return datetime.fromisoformat(override.replace("Z", "+00:00"))
    return datetime.now(timezone.utc)


def group_daily(keys):
    """-> (orphans, {backup_id: {suffix: key}})."""
    orphans, sets = [], {}
    for key in keys:
        m = DAILY_RE.match(key)
        if not m:
            orphans.append(key)
            continue
        suffix = SUFFIXES[m.group(2) or ""]
        sets.setdefault(f"kalakaar-{m.group(1)}", {})[suffix] = key
    return orphans, sets


def group_monthly(keys):
    """-> (orphans, {set_id: {suffix: key}}) where set_id is
    'YYYY-MM/kalakaar-TS'."""
    orphans, sets = [], {}
    for key in keys:
        m = MONTHLY_RE.match(key)
        if not m:
            orphans.append(key)
            continue
        suffix = SUFFIXES[m.group(3) or ""]
        set_id = f"{m.group(1)}/kalakaar-{m.group(2)}"
        sets.setdefault(set_id, {})[suffix] = key
    return orphans, sets


def complete_only(sets):
    return {bid: s for bid, s in sets.items() if set(s) == NEEDED}


def ts_of(set_id):
    return set_id.rsplit("kalakaar-", 1)[-1]


def order_newest_first(complete):
    return sorted(complete.items(), key=lambda kv: parse_ts(ts_of(kv[0])), reverse=True)


def report_orphans(label, orphans):
    if not orphans:
        return
    log(f"{len(orphans)} unrecognised {label} object(s) — reported, never deleted")
    for k in orphans[:10]:
        log(f"  orphan: {k}")


def report_incomplete(label, sets, complete):
    """Sets matching the naming scheme but missing required objects —
    documented, never counted toward retention, never deleted."""
    incomplete = {bid: s for bid, s in sets.items() if bid not in complete}
    if not incomplete:
        return
    log(
        f"{len(incomplete)} incomplete {label} set(s) — reported, "
        "excluded from retention, never deleted"
    )
    for bid in sorted(incomplete)[:10]:
        missing = NEEDED - set(incomplete[bid])
        log(f"  incomplete set {bid} (missing: {', '.join(sorted(missing))})")


def delete_keys(keys):
    """Delete each key individually; collect failures, keep going."""
    failures = []
    for key in keys:
        try:
            aws("s3api", "delete-object", "--bucket", BUCKET, "--key", key)
            log(f"  deleted {key}")
        except RetentionError as exc:
            failures.append((key, str(exc)))
            log(f"  DELETE FAILED {key}: {exc}")
    return failures


# ---------------------------------------------------------------- promotion

def monthly_sets_for_month(month_keys):
    """Group monthly/ keys belonging to one YYYY-MM dir into sets."""
    _, sets = group_monthly(month_keys)
    return complete_only(sets)


def promote_monthly(daily_complete):
    """Promote the latest complete daily set from the previous UTC month
    into monthly/<YYYY-MM>/ unless that month already has a complete set.

    Returns prev_month string. Raises RetentionError on failure — the
    caller must abort all retention (source dailies stay untouched).
    """
    now = utcnow()
    prev = (now.replace(day=1) - timedelta(days=1))
    prev_month = prev.strftime("%Y-%m")
    prev_yyyymm = prev_month.replace("-", "")

    candidates = []
    for bid, keys in daily_complete.items():
        ts = ts_of(bid)
        if ts[:6] == prev_yyyymm:
            candidates.append((parse_ts(ts), bid, keys))
    if not candidates:
        log(
            f"no complete daily backups for {prev_month} — "
            "promotion skipped; all daily backups retained"
        )
        return prev_month
    candidates.sort(key=lambda c: c[0], reverse=True)
    _, src_id, src_keys = candidates[0]
    src_ts = ts_of(src_id)
    month_dir = f"{MONTHLY_PREFIX}{prev_month}/"

    # Existing complete monthly sets under this month dir?
    existing_keys = [k for k in list_keys(month_dir) if MONTHLY_RE.match(k)]
    existing_sets = complete_only(group_monthly(existing_keys)[1])
    if existing_sets:
        log(f"monthly snapshot for {prev_month} already exists — skipping promotion")
        return prev_month

    base = f"kalakaar-{src_ts}.dump.age"
    dst_base = f"{month_dir}{base}"

    # Server-side copy .age and .sha256 — ciphertext bytes (and hash)
    # are identical, so no re-encryption or re-hashing is needed.
    for suffix, dst_suffix in (("age", ""), ("sha256", ".sha256")):
        src_key = src_keys[suffix]
        dst_key = dst_base + dst_suffix
        aws(
            "s3api", "copy-object",
            "--bucket", BUCKET, "--key", dst_key,
            "--copy-source", f"{BUCKET}/{src_key}",
        )
        log(f"  copied {src_key} -> {dst_key}")

    # Build the monthly manifest from the source manifest, annotated.
    with tempfile.TemporaryDirectory() as td:
        meta_local = os.path.join(td, "meta.json")
        meta_out = os.path.join(td, "meta-out.json")
        aws(
            "s3api", "get-object",
            "--bucket", BUCKET, "--key", src_keys["meta"],
            meta_local,
        )
        with open(meta_local) as f:
            meta = json.load(f)
        meta["monthly_snapshot"] = True
        meta["monthly_prefix"] = month_dir
        meta["source_daily_key"] = src_keys["age"]
        meta["source_backup_id"] = src_id
        meta["promoted_at"] = utcnow().isoformat()
        meta["object_key"] = dst_base
        with open(meta_out, "w") as f:
            json.dump(meta, f, indent=2)
        aws("s3", "cp", meta_out, f"s3://{BUCKET}/{dst_base}.meta.json")

    # Verify all three monthly objects BEFORE retention may run.
    checks = [
        (dst_base, head_size(src_keys["age"])),
        (dst_base + ".sha256", head_size(src_keys["sha256"])),
        (dst_base + ".meta.json", None),  # size unknown; must exist >0
    ]
    for key, want in checks:
        got = head_size(key)
        if want is not None and got != want:
            raise RetentionError(
                f"monthly verification failed for {key}: "
                f"expected {want} bytes, found {got}"
            )
        if want is None and got <= 0:
            raise RetentionError(f"monthly manifest empty/missing: {key}")
    log(f"monthly promotion verified: {dst_base} (source {src_id})")
    return prev_month


# ---------------------------------------------------------------- retention

def plan_deletions(ordered_complete, keep):
    """backup_ids beyond the newest `keep` COMPLETE sets."""
    if len(ordered_complete) <= keep:
        return []
    return [bid for bid, _ in ordered_complete[keep:]]


def main():
    if not ACCOUNT_ID:
        die("R2_ACCOUNT_ID is not set")
    if not os.environ.get("AWS_ACCESS_KEY_ID") or not os.environ.get(
        "AWS_SECRET_ACCESS_KEY"
    ):
        die("AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY are not set")

    # ---- Phase 1: list + group everything (failure ⇒ zero deletions) -----
    try:
        daily_keys = list_keys(DAILY_PREFIX)
        monthly_keys = list_keys(MONTHLY_PREFIX)
    except RetentionError as exc:
        die(f"object listing failed — no cleanup performed: {exc}")

    daily_orphans, daily_sets = group_daily(daily_keys)
    monthly_orphans, monthly_sets = group_monthly(monthly_keys)
    daily_complete = complete_only(daily_sets)
    monthly_complete = complete_only(monthly_sets)

    report_orphans("daily", daily_orphans)
    report_orphans("monthly", monthly_orphans)
    report_incomplete("daily", daily_sets, daily_complete)
    report_incomplete("monthly", monthly_sets, monthly_complete)

    ordered_daily = order_newest_first(daily_complete)
    ordered_monthly = order_newest_first(monthly_complete)
    log(
        f"found {len(ordered_daily)} complete daily set(s), "
        f"{len(ordered_monthly)} complete monthly set(s)"
    )

    # ---- Phase 2: monthly promotion (failure ⇒ zero deletions) ----------
    try:
        promote_monthly(daily_complete)
    except RetentionError as exc:
        die(f"monthly promotion failed — no deletions performed: {exc}")

    # Re-list monthly/ so retention sees the promoted set.
    try:
        monthly_keys = list_keys(MONTHLY_PREFIX)
    except RetentionError as exc:
        die(f"monthly re-listing failed — no deletions performed: {exc}")
    monthly_orphans2, monthly_sets = group_monthly(monthly_keys)
    report_orphans("monthly(post-promotion)", monthly_orphans2)
    monthly_complete = complete_only(monthly_sets)
    report_incomplete("monthly(post-promotion)", monthly_sets, monthly_complete)
    ordered_monthly = order_newest_first(monthly_complete)

    # ---- Phase 3: deletion plan (complete sets only, strict namespace) --
    delete_plan = []  # (backup_id, [keys])
    for bid in plan_deletions(ordered_daily, KEEP_DAILY):
        delete_plan.append((bid, [daily_complete[bid][s] for s in ("age", "sha256", "meta")]))
    for set_id in plan_deletions(ordered_monthly, KEEP_MONTHLY):
        delete_plan.append((set_id, [monthly_complete[set_id][s] for s in ("age", "sha256", "meta")]))

    if not delete_plan:
        log("nothing to delete — within retention limits")
    else:
        total = sum(len(k) for _, k in delete_plan)
        log(f"planned deletion of {len(delete_plan)} backup set(s) / {total} object(s)")
        for bid, keys in delete_plan:
            log(f"  set {bid}:")
            for key in keys:
                in_ns = (
                    (key.startswith(DAILY_PREFIX) and DAILY_RE.match(key))
                    or (key.startswith(MONTHLY_PREFIX) and MONTHLY_RE.match(key))
                )
                if not in_ns:
                    die(f"refusing to delete out-of-namespace key: {key}")
                log(f"    {key}")

    # ---- Phase 4: delete --------------------------------------------------
    all_failures = []
    for bid, keys in delete_plan:
        log(f"deleting backup set {bid}")
        all_failures.extend(delete_keys(keys))

    if all_failures:
        die(
            f"{len(all_failures)} object deletion(s) failed — "
            "affected keys reported above; all other objects preserved; "
            "next run retries idempotently"
        )
    log("retention complete")


if __name__ == "__main__":
    main()
