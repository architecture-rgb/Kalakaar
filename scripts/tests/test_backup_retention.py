#!/usr/bin/env python3
"""Tests for scripts/backup-retention.py using a fake `aws` CLI.

The fake aws (written to a temp bin dir per test run) emulates the S3
subset the retention script uses — list-objects-v2 (paginated),
head-object, get-object, copy-object, delete-object, s3 cp — against a
plain directory (FAKE_BUCKET_DIR). Deletion behaviour is asserted on the
resulting filesystem state, not on helper output.

Run:  python3 -m unittest scripts.tests.test_backup_retention -v
  or: python3 scripts/tests/test_backup_retention.py
"""

import json
import os
import shutil
import stat
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
RETENTION = REPO_ROOT / "scripts" / "backup-retention.py"

FAKE_AWS = r"""#!/usr/bin/env python3
import json, os, shutil, sys
from pathlib import Path

BUCKET_DIR = Path(os.environ["FAKE_BUCKET_DIR"])
ARGS = sys.argv[1:]
if "--endpoint-url" in ARGS:
    i = ARGS.index("--endpoint-url")
    del ARGS[i:i + 2]

def opt(name, default=None):
    return ARGS[ARGS.index(name) + 1] if name in ARGS else default

def fail(msg):
    print(msg, file=sys.stderr)
    sys.exit(255)

def all_keys():
    return sorted(str(p.relative_to(BUCKET_DIR)) for p in BUCKET_DIR.rglob("*") if p.is_file())

cmd = ARGS[:2]

if os.environ.get("FAKE_AWS_FAIL_LIST") and cmd == ["s3api", "list-objects-v2"]:
    fail("simulated list failure")

if cmd == ["s3api", "list-objects-v2"]:
    prefix = opt("--prefix", "")
    token = opt("--starting-token")
    page_size = int(os.environ.get("FAKE_PAGE_SIZE", "1000"))
    keys = [k for k in all_keys() if k.startswith(prefix)]
    if token:
        keys = [k for k in keys if k > token]
    page = keys[:page_size]
    truncated = len(keys) > page_size
    out = {"Contents": [{"Key": k} for k in page], "IsTruncated": truncated}
    if truncated and page:
        out["NextContinuationToken"] = page[-1]
    print(json.dumps(out))

elif cmd == ["s3api", "head-object"]:
    key = opt("--key")
    p = BUCKET_DIR / key
    if not p.exists():
        fail("Not Found")
    size = p.stat().st_size
    if "--query" in ARGS and "ContentLength" in ARGS:
        print(size)
    else:
        print(json.dumps({"ContentLength": size}))

elif cmd == ["s3api", "get-object"]:
    key, outfile = opt("--key"), ARGS[-1]
    src = BUCKET_DIR / key
    if not src.exists():
        fail("NoSuchKey")
    shutil.copy(src, outfile)

elif cmd == ["s3api", "copy-object"]:
    dst = opt("--key")
    copy_source = opt("--copy-source")  # "bucket/key"
    src_key = copy_source.split("/", 1)[1]
    if os.environ.get("FAKE_AWS_FAIL_COPY") and dst.startswith(os.environ["FAKE_AWS_FAIL_COPY"]):
        fail("simulated copy failure")
    src, d = BUCKET_DIR / src_key, BUCKET_DIR / dst
    if not src.exists():
        fail("NoSuchKey")
    d.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy(src, d)

elif cmd == ["s3api", "delete-object"]:
    key = opt("--key")
    if os.environ.get("FAKE_AWS_FAIL_DELETE") and os.environ["FAKE_AWS_FAIL_DELETE"] in key:
        fail("simulated delete failure")
    p = BUCKET_DIR / key
    if p.exists():
        p.unlink()

elif len(ARGS) >= 4 and ARGS[0] == "s3" and ARGS[1] == "cp":
    positional = [a for a in ARGS[2:] if not a.startswith("-")]
    src, dst = positional[0], positional[1]
    if dst.startswith("s3://"):
        key = dst.split("/", 3)[3]
        d = BUCKET_DIR / key
        d.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(src, d)
    else:
        key = src.split("/", 3)[3]
        shutil.copy(BUCKET_DIR / key, dst)

else:
    fail(f"fake aws: unhandled args {ARGS}")
"""


def ts(y, m, d, hh=0, mm=0, ss=0):
    return f"{y:04d}{m:02d}{d:02d}T{hh:02d}{mm:02d}{ss:02d}Z"


def seq_ts(n, start=(2026, 9, 1)):
    """n consecutive daily timestamps from `start` (date, y/m/d)."""
    from datetime import date, timedelta
    d = date(*start)
    for _ in range(n):
        yield d.strftime("%Y%m%dT000000Z")
        d += timedelta(days=1)


def daily_key(t, suffix=""):
    return f"daily/kalakaar-{t}.dump.age{suffix}"


def monthly_key(month, t, suffix=""):
    return f"monthly/{month}/kalakaar-{t}.dump.age{suffix}"


class RetentionTestBase(unittest.TestCase):
    """Each test gets a fresh fake bucket dir + fake aws on PATH."""

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="retention-test-"))
        self.bucket = self.tmp / "bucket"
        self.bucket.mkdir()
        self.bin = self.tmp / "bin"
        self.bin.mkdir()
        aws = self.bin / "aws"
        aws.write_text(FAKE_AWS)
        aws.chmod(aws.stat().st_mode | stat.S_IXUSR | stat.S_IXGRP | stat.S_IXOTH)
        self.env = dict(os.environ)
        self.env.update(
            PATH=f"{self.bin}:{os.environ['PATH']}",
            FAKE_BUCKET_DIR=str(self.bucket),
            R2_ACCOUNT_ID="test-account",
            R2_BUCKET_NAME="test-bucket",
            AWS_ACCESS_KEY_ID="x",
            AWS_SECRET_ACCESS_KEY="x",
        )
        self.env.pop("BACKUP_NOW", None)

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    # ---- helpers ------------------------------------------------------
    def put(self, key, content=b"data"):
        p = self.bucket / key
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(content)

    def get(self, key):
        p = self.bucket / key
        return p.read_bytes() if p.exists() else None

    def keys(self, prefix=""):
        return sorted(
            str(p.relative_to(self.bucket))
            for p in self.bucket.rglob("*")
            if p.is_file() and str(p.relative_to(self.bucket)).startswith(prefix)
        )

    def mk_daily_set(self, t, meta=True):
        self.put(daily_key(t), b"cipher-" + t.encode())
        self.put(daily_key(t, ".sha256"), b"hash-" + t.encode())
        if meta:
            self.put(
                daily_key(t, ".meta.json"),
                json.dumps({"backup_timestamp_utc": t, "object_key": daily_key(t)}).encode(),
            )

    def mk_monthly_set(self, month, t, meta=True):
        self.put(monthly_key(month, t), b"mcipher-" + t.encode())
        self.put(monthly_key(month, t, ".sha256"), b"mhash-" + t.encode())
        if meta:
            self.put(
                monthly_key(month, t, ".meta.json"),
                json.dumps({"monthly_snapshot": True}).encode(),
            )

    def run_retention(self, now=None, extra_env=None):
        env = dict(self.env)
        if now:
            env["BACKUP_NOW"] = now
        if extra_env:
            env.update(extra_env)
        return subprocess.run(
            [sys.executable, str(RETENTION)],
            env=env, capture_output=True, text=True, timeout=120,
        )

    def daily_ids(self):
        """Complete daily backup ids present in the bucket."""
        out = set()
        for k in self.keys("daily/"):
            if k.endswith(".dump.age"):
                out.add(k.split("kalakaar-")[1].split(".")[0])
        return {t for t in out}


class DailyRetentionTests(RetentionTestBase):
    def test_fewer_than_30_nothing_deleted(self):
        for i in range(10):
            self.mk_daily_set(ts(2026, 11, i + 1))
        r = self.run_retention()
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(len(self.keys("daily/")), 30)  # 10 sets × 3

    def test_exactly_30_nothing_deleted(self):
        for i in range(30):
            self.mk_daily_set(ts(2026, 11, i + 1))
        r = self.run_retention()
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(len(self.keys("daily/")), 90)

    def test_more_than_30_only_oldest_complete_sets_deleted(self):
        # 35 complete sets, oldest 5 days in October, newest 30 in November
        for i in range(5):
            self.mk_daily_set(ts(2026, 10, 27 + i))
        for i in range(30):
            self.mk_daily_set(ts(2026, 11, i + 1))
        r = self.run_retention(now="2026-12-01T00:00:00Z")
        self.assertEqual(r.returncode, 0, r.stderr)
        remaining = self.daily_ids()
        self.assertEqual(len(remaining), 30)
        # The five October sets are gone entirely (all 3 objects each)
        self.assertFalse(any(t.startswith("202610") for t in remaining))
        # Newest November set still present
        self.assertIn(ts(2026, 11, 30), remaining)
        self.assertEqual(len(self.keys("daily/")), 90)

    def test_incomplete_daily_set_never_deleted_nor_counted(self):
        # 31 complete + 1 incomplete (missing .meta.json)
        stamps = list(seq_ts(31))
        for t in stamps:
            self.mk_daily_set(t)
        self.mk_daily_set(ts(2026, 8, 1), meta=False)
        r = self.run_retention()
        self.assertEqual(r.returncode, 0, r.stderr)
        # 31 complete sets → oldest complete deleted; the
        # August incomplete set must survive untouched.
        self.assertTrue(self.get(daily_key(ts(2026, 8, 1))))
        self.assertIsNone(self.get(daily_key(ts(2026, 8, 1), ".meta.json")))
        self.assertIn("incomplete", r.stdout)

    def test_missing_metadata_set_is_incomplete(self):
        for t in seq_ts(31):
            self.mk_daily_set(t)
        # A set with only .age + .sha256 (meta upload failed previously)
        t = ts(2026, 10, 15)
        self.put(daily_key(t), b"orphan")
        self.put(daily_key(t, ".sha256"), b"orphanhash")
        r = self.run_retention()
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIsNotNone(self.get(daily_key(t)))
        self.assertIsNotNone(self.get(daily_key(t, ".sha256")))

    def test_pagination_all_pagesconsidered(self):
        self.env["FAKE_PAGE_SIZE"] = "7"
        for i in range(35):
            self.mk_daily_set(ts(2026, 11, (i % 28) + 1, i // 28))
        # ensure distinct timestamps
        # (i//28 gives hour 0/1 — timestamps still unique per i)
        r = self.run_retention()
        self.assertEqual(r.returncode, 0, r.stderr + r.stdout)
        self.assertLessEqual(len(self.daily_ids()), 30)
        self.assertEqual(len(self.keys("daily/")), 90)

    def test_newest_daily_never_deleted(self):
        stamps = list(seq_ts(31, start=(2026, 10, 1)))
        for t in stamps:
            self.mk_daily_set(t)
        newest = stamps[-1]
        r = self.run_retention(now="2026-12-01T00:00:00Z")
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn(newest, self.daily_ids())
        # exactly the oldest one is gone
        self.assertNotIn(stamps[0], self.daily_ids())
        self.assertEqual(len(self.daily_ids()), 30)


class MonthlyPromotionTests(RetentionTestBase):
    def test_current_month_run_promotes_latest_previous_month(self):
        # "now" = Dec 14 → previous month Nov; latest Nov daily wins
        self.mk_daily_set(ts(2026, 11, 20, 10))
        self.mk_daily_set(ts(2026, 11, 25, 10))
        self.mk_daily_set(ts(2026, 11, 28, 10))
        self.mk_daily_set(ts(2026, 12, 1))
        r = self.run_retention(now="2026-12-14T02:30:00Z")
        self.assertEqual(r.returncode, 0, r.stderr + r.stdout)
        promoted = ts(2026, 11, 28, 10)
        for suffix in ("", ".sha256", ".meta.json"):
            self.assertIsNotNone(
                self.get(monthly_key("2026-11", promoted, suffix)),
                f"missing monthly{suffix}",
            )
        # ciphertext bytes identical to source daily
        self.assertEqual(
            self.get(monthly_key("2026-11", promoted)),
            self.get(daily_key(promoted)),
        )
        # manifest updated, no secrets
        meta = json.loads(self.get(monthly_key("2026-11", promoted, ".meta.json")))
        self.assertTrue(meta["monthly_snapshot"])
        self.assertEqual(meta["source_daily_key"], daily_key(promoted))
        self.assertIn("monthly/2026-11/", meta["object_key"])
        # source daily untouched
        self.assertIsNotNone(self.get(daily_key(promoted)))

    def test_existing_monthly_not_overwritten(self):
        self.mk_daily_set(ts(2026, 11, 25, 10))
        sentinel = b"SENTINEL-EXISTING-MONTHLY"
        self.put(monthly_key("2026-11", ts(2026, 11, 20), ".meta.json"), sentinel)
        self.put(monthly_key("2026-11", ts(2026, 11, 20)), b"existing-cipher")
        self.put(monthly_key("2026-11", ts(2026, 11, 20, 0, 0, 1), ".sha256"), b"h")
        # complete existing set for Nov
        self.mk_monthly_set("2026-11", ts(2026, 11, 20))
        self.put(monthly_key("2026-11", ts(2026, 11, 20), ".meta.json"), sentinel)
        r = self.run_retention(now="2026-12-05T00:00:00Z")
        self.assertEqual(r.returncode, 0, r.stderr + r.stdout)
        # existing monthly objects unchanged; no second set created
        self.assertEqual(
            self.get(monthly_key("2026-11", ts(2026, 11, 20), ".meta.json")),
            sentinel,
        )
        monthly_ts = {k.split("kalakaar-")[1].split(".")[0]
                      for k in self.keys("monthly/") if k.endswith(".dump.age")}
        self.assertEqual(monthly_ts, {ts(2026, 11, 20)})

    def test_missed_boundary_still_promotes_previous_month(self):
        # Simulate: no run during early Dec; first successful run Dec 20.
        # Previous month is still November → promote its latest daily.
        self.mk_daily_set(ts(2026, 11, 30, 23))
        r = self.run_retention(now="2026-12-20T02:17:00Z")
        self.assertEqual(r.returncode, 0, r.stderr + r.stdout)
        self.assertIsNotNone(self.get(monthly_key("2026-11", ts(2026, 11, 30, 23))))

    def test_no_previous_month_backup_no_promotion(self):
        # Only December dailies exist; November has none.
        self.mk_daily_set(ts(2026, 12, 5))
        r = self.run_retention(now="2026-12-14T02:17:00Z")
        self.assertEqual(r.returncode, 0, r.stderr + r.stdout)
        self.assertIn("no complete daily backups", r.stdout)
        self.assertEqual(self.keys("monthly/"), [])
        # daily retained
        self.assertIsNotNone(self.get(daily_key(ts(2026, 12, 5))))

    def test_incomplete_daily_not_promoted(self):
        t = ts(2026, 11, 25)
        self.put(daily_key(t), b"cipher")
        self.put(daily_key(t, ".sha256"), b"hash")
        # missing .meta.json → incomplete → cannot be promoted
        r = self.run_retention(now="2026-12-02T00:00:00Z")
        self.assertEqual(r.returncode, 0, r.stderr + r.stdout)
        self.assertEqual(self.keys("monthly/"), [])

    def test_partial_promotion_failure_keeps_daily_source(self):
        self.mk_daily_set(ts(2026, 11, 25))
        # fail the copy of the .sha256 object to monthly
        env_fail = "monthly/2026-11/kalakaar-"
        r = self.run_retention(
            now="2026-12-02T00:00:00Z",
            extra_env={"FAKE_AWS_FAIL_COPY": env_fail},
        )
        self.assertNotEqual(r.returncode, 0)
        # daily source fully intact; partial monthly .age may exist but
        # set is incomplete → reported, never deleted later
        self.assertIsNotNone(self.get(daily_key(ts(2026, 11, 25))))
        self.assertIsNotNone(self.get(daily_key(ts(2026, 11, 25), ".meta.json")))
        # rerun without failure completes promotion idempotently
        r2 = self.run_retention(now="2026-12-02T01:00:00Z")
        self.assertEqual(r2.returncode, 0, r2.stderr + r2.stdout)
        self.assertIsNotNone(self.get(monthly_key("2026-11", ts(2026, 11, 25))))


class MonthlyRetentionTests(RetentionTestBase):
    def test_fewer_than_12_monthly_nothing_deleted(self):
        for i in range(6):
            self.mk_monthly_set(f"2026-{i+1:02d}", ts(2026, i + 1, 15))
        r = self.run_retention(now="2026-12-14T00:00:00Z")
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(len(self.keys("monthly/")), 18)

    def test_more_than_12_monthly_only_oldest_deleted(self):
        # 14 monthly sets Jan 2025 .. Feb 2026
        months = []
        y, m = 2025, 1
        for _ in range(14):
            months.append(f"{y}-{m:02d}")
            m += 1
            if m > 12:
                m, y = 1, y + 1
        for i, mo in enumerate(months):
            self.mk_monthly_set(mo, ts(int(mo[:4]), int(mo[5:]), 15))
        r = self.run_retention(now="2026-12-14T00:00:00Z")
        self.assertEqual(r.returncode, 0, r.stderr + r.stdout)
        remaining_months = {
            k.split("/")[1] for k in self.keys("monthly/") if k.endswith(".dump.age")
        }
        self.assertEqual(len(remaining_months), 12)
        self.assertNotIn("2025-01", remaining_months)
        self.assertNotIn("2025-02", remaining_months)
        self.assertIn("2026-02", remaining_months)  # newest kept
        self.assertEqual(len(self.keys("monthly/")), 36)

    def test_newest_monthly_never_deleted(self):
        months = [f"2025-{m:02d}" for m in range(1, 13)] + ["2026-01", "2026-02"]
        for mo in months:
            self.mk_monthly_set(mo, ts(int(mo[:4]), int(mo[5:]), 15))
        r = self.run_retention(now="2026-12-14T00:00:00Z")
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertTrue(
            any(k.startswith("monthly/2026-02/") for k in self.keys("monthly/"))
        )


class SafetyTests(RetentionTestBase):
    def test_listing_failure_no_deletion(self):
        for i in range(35):
            self.mk_daily_set(ts(2026, 11, (i % 28) + 1, i // 28))
        before = set(self.keys())
        r = self.run_retention(extra_env={"FAKE_AWS_FAIL_LIST": "1"})
        self.assertNotEqual(r.returncode, 0)
        self.assertEqual(set(self.keys()), before)

    def test_delete_failure_explicit_and_idempotent_retry(self):
        stamps = list(seq_ts(31, start=(2026, 10, 1)))
        for t in stamps:
            self.mk_daily_set(t)
        # fail deletion of objects for the oldest set only
        oldest = stamps[0]
        r = self.run_retention(extra_env={"FAKE_AWS_FAIL_DELETE": oldest})
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("DELETE FAILED", r.stdout)
        # the failed objects remain; the run reported failure
        self.assertIsNotNone(self.get(daily_key(oldest)))
        # idempotent retry without the fault deletes them cleanly
        r2 = self.run_retention(now="2026-12-01T00:00:00Z")
        self.assertEqual(r2.returncode, 0, r2.stderr + r2.stdout)
        self.assertIsNone(self.get(daily_key(oldest)))
        self.assertEqual(len(self.daily_ids()), 30)

    def test_idempotent_second_run_deletes_nothing(self):
        for i in range(35):
            self.mk_daily_set(ts(2026, 11, (i % 28) + 1, i // 28))
        r1 = self.run_retention()
        self.assertEqual(r1.returncode, 0, r1.stderr)
        snapshot = set(self.keys())
        r2 = self.run_retention()
        self.assertEqual(r2.returncode, 0, r2.stderr)
        self.assertEqual(set(self.keys()), snapshot)
        self.assertIn("nothing to delete", r2.stdout)

    def test_foreign_objects_in_prefix_ignored(self):
        self.put("daily/README.txt", b"not a backup")
        self.put("daily/random-file.bin", b"junk")
        self.mk_daily_set(ts(2026, 11, 1))
        r = self.run_retention()
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIsNotNone(self.get("daily/README.txt"))
        self.assertIsNotNone(self.get("daily/random-file.bin"))


if __name__ == "__main__":
    unittest.main()
