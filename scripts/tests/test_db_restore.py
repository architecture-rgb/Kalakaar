#!/usr/bin/env python3
"""Tests for scripts/db-restore.sh.

Strategy: a real encrypted backup fixture is produced once per suite —
a disposable PostgreSQL DB is migrated with the project's own Django
migrations, dumped with `pg_dump -Fc`, encrypted with a throwaway age
keypair, and placed in a fake R2 bucket (filesystem) served by the same
fake `aws` CLI used by the retention tests. Restore targets are fresh,
empty disposable databases on the local dev PostgreSQL instance
(credentials read from api/.env at runtime — never hardcoded).

Run:  python3 scripts/tests/test_db_restore.py
  or: python3 -m unittest scripts.tests.test_db_restore -v
"""

import json
import os
import shutil
import stat
import subprocess
import sys
import tempfile
import unittest
import uuid
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT))

from scripts.tests.test_backup_retention import FAKE_AWS

REPO_ROOT = Path(__file__).resolve().parents[2]
RESTORE = REPO_ROOT / "scripts" / "db-restore.sh"
API_DIR = REPO_ROOT / "api"
VENV_PY = API_DIR / ".venv" / "bin" / "python"
AGE = Path.home() / ".local" / "bin" / "age"
AGE_KEYGEN = Path.home() / ".local" / "bin" / "age-keygen"
ENV_FILE = API_DIR / ".env"

SUITE_TMP = None
SRC_DB = "kalakaar_rst_src"
SRC2_DB = "kalakaar_rst_src_noschema"
BASE_URL = None  # postgresql:// URL from api/.env (dev instance, port 5433)


def sh(cmd, env=None, cwd=None, check=True, capture=True):
    return subprocess.run(
        cmd, env=env, cwd=cwd, check=check,
        capture_output=capture, text=True,
    )


def db_url(dbname):
    # swap the path component of BASE_URL
    head, _, _ = BASE_URL.partition("/")
    # BASE_URL like postgresql://user:pw@host:port/kalakaar
    base = BASE_URL.rsplit("/", 1)[0]
    return f"{base}/{dbname}"


def psql_sql(sql, dbname="postgres", url=None):
    url = url or db_url(dbname)
    return sh(["psql", url, "-v", "ON_ERROR_STOP=1", "-Atc", sql])


def createdb(name):
    psql_sql(f'CREATE DATABASE "{name}"', dbname="kalakaar")


def dropdb(name):
    psql_sql(
        "SELECT pg_terminate_backend(pid) FROM pg_stat_activity "
        f"WHERE datname='{name}' AND pid <> pg_backend_pid()",
        dbname="kalakaar",
    )
    psql_sql(f'DROP DATABASE IF EXISTS "{name}"', dbname="kalakaar")


def make_backup_objects(bucket_dir, object_key, dump_path, age_bin_dir):
    """Encrypt dump_path into bucket_dir under object_key (+sidecar+meta)."""
    env = dict(os.environ)
    env["PATH"] = f"{age_bin_dir}:{env['PATH']}"
    enc = bucket_dir / object_key
    enc.parent.mkdir(parents=True, exist_ok=True)
    recipient = (bucket_dir / ".recipient").read_text().strip()
    sh([str(AGE), "-r", recipient, "-o", str(enc), str(dump_path)], env=env)
    digest = sh(["sha256sum", str(enc)]).stdout.split()[0]
    (bucket_dir / f"{object_key}.sha256").write_text(f"{digest}  {enc.name}\n")
    (bucket_dir / f"{object_key}.meta.json").write_text(json.dumps({
        "backup_timestamp_utc": "20261201T000000Z",
        "object_key": object_key,
        "fixture": True,
    }))
    return enc


def dump_db(dbname, out_path):
    env = dict(os.environ)
    env["DATABASE_URL"] = db_url(dbname)
    sh(["pg_dump", "--no-password", "-Fc", "-f", str(out_path),
        db_url(dbname)], env=env)


class RestoreTestBase(unittest.TestCase):
    bucket_template = None  # populated by setUpClass
    target_counter = 0

    @classmethod
    def setUpClass(cls):
        global SUITE_TMP, BASE_URL
        if not ENV_FILE.exists():
            raise unittest.SkipTest("api/.env not found")
        for line in ENV_FILE.read_text().splitlines():
            if line.startswith("DATABASE_URL="):
                BASE_URL = line.split("=", 1)[1].strip().strip('"').strip("'")
                break
        if not BASE_URL or not VENV_PY.exists():
            raise unittest.SkipTest("DATABASE_URL or api/.venv missing")
        for tool in ("pg_dump", "pg_restore", "psql"):
            if shutil.which(tool) is None:
                raise unittest.SkipTest(f"{tool} not found")
        if not AGE.exists():
            raise unittest.SkipTest("age binary not found in ~/.local/bin")

        SUITE_TMP = Path(tempfile.mkdtemp(prefix="restore-suite-"))
        work = SUITE_TMP / "work"
        work.mkdir()

        # throwaway age keypair for the whole suite
        cls.age_dir = SUITE_TMP / "age"
        cls.age_dir.mkdir()
        cls.identity = cls.age_dir / "identity.txt"
        sh([str(AGE_KEYGEN), "-o", str(cls.identity)])
        recipient = [
            l.split(":", 1)[1].strip()
            for l in cls.identity.read_text().splitlines()
            if "public key" in l
        ][0]
        (cls.age_dir / ".recipient").write_text(recipient)
        # a SECOND identity for wrong-key tests
        cls.identity_wrong = cls.age_dir / "identity-wrong.txt"
        sh([str(AGE_KEYGEN), "-o", str(cls.identity_wrong)])

        # --- build the source fixture DB -------------------------------
        cls.src_url = db_url(SRC_DB)
        dropdb(SRC_DB)
        createdb(SRC_DB)
        mig_env = dict(os.environ, DATABASE_URL=cls.src_url)
        sh([str(VENV_PY), "manage.py", "migrate", "--run-syncdb", "--noinput"],
           env=mig_env, cwd=API_DIR)
        # one consultation row so data verification is meaningful
        sh([str(VENV_PY), "-c", (
            "import os,django;os.environ.setdefault('DJANGO_SETTINGS_MODULE','config.settings');"
            "django.setup();"
            "from apps.content.models import ConsultationRequest;"
            f"ConsultationRequest.objects.create(name='Restore Drill',phone='+910000000000',"
            f"project_type='general',client_request_id='{uuid.uuid4()}')"
        )], env=mig_env, cwd=API_DIR)

        cls.dump_path = work / "src.dump"
        dump_db(SRC_DB, cls.dump_path)

        # encrypted fixture objects under daily/
        cls.bucket_template = SUITE_TMP / "bucket-template"
        cls.bucket_template.mkdir()
        (cls.bucket_template / ".recipient").write_text(recipient)
        cls.object_key = "daily/kalakaar-20261201T000000Z.dump.age"
        make_backup_objects(
            cls.bucket_template, cls.object_key, cls.dump_path, str(cls.age_dir))

        # --- second fixture: schema missing whatsapp table --------------
        dropdb(SRC2_DB)
        createdb(SRC2_DB)
        mig_env2 = dict(os.environ, DATABASE_URL=db_url(SRC2_DB))
        sh([str(VENV_PY), "manage.py", "migrate", "--run-syncdb", "--noinput"],
           env=mig_env2, cwd=API_DIR)
        psql_sql("DROP TABLE whatsapp_whatsappclick CASCADE", dbname=SRC2_DB,
                 url=db_url(SRC2_DB))
        dump2 = work / "src2.dump"
        dump_db(SRC2_DB, dump2)
        cls.object_key2 = "daily/kalakaar-20261202T000000Z.dump.age"
        make_backup_objects(
            cls.bucket_template, cls.object_key2, dump2, str(cls.age_dir))

    @classmethod
    def tearDownClass(cls):
        for db in (SRC_DB, SRC2_DB):
            try:
                dropdb(db)
            except Exception:
                pass
        if SUITE_TMP:
            shutil.rmtree(SUITE_TMP, ignore_errors=True)

    # ---- per-test scaffolding -----------------------------------------
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="restore-test-"))
        self.bucket = self.tmp / "bucket"
        shutil.copytree(self.bucket_template, self.bucket)
        self.bin = self.tmp / "bin"
        self.bin.mkdir()
        aws = self.bin / "aws"
        aws.write_text(FAKE_AWS)
        aws.chmod(aws.stat().st_mode | stat.S_IXUSR | stat.S_IXGRP | stat.S_IXOTH)

        RestoreTestBase.target_counter += 1
        self.target_db = f"kalakaar_rst_dst_{os.getpid()}_{self.target_counter}"
        dropdb(self.target_db)
        createdb(self.target_db)
        self.addCleanup(self._drop_target)

        home_bin = str(Path.home() / ".local" / "bin")
        self.env = dict(os.environ)
        self.env.update(
            PATH=f"{self.bin}:{home_bin}:{os.environ['PATH']}",
            FAKE_BUCKET_DIR=str(self.bucket),
            R2_ACCOUNT_ID="test-account",
            R2_BUCKET_NAME="test-bucket",
            R2_ACCESS_KEY_ID="x",
            R2_SECRET_ACCESS_KEY="x",
            RESTORE_DATABASE_URL=db_url(self.target_db),
            RESTORE_CONFIRM=self.target_db,
            AGE_IDENTITY_FILE=str(self.identity),
        )

    def _drop_target(self):
        try:
            dropdb(self.target_db)
        except Exception:
            pass
        shutil.rmtree(self.tmp, ignore_errors=True)

    def run_restore(self, key=None, extra_env=None, remove_env=()):
        env = dict(self.env)
        for k in remove_env:
            env.pop(k, None)
        if extra_env:
            env.update(extra_env)
        return subprocess.run(
            ["bash", str(RESTORE), key or self.object_key],
            env=env, capture_output=True, text=True, timeout=300,
        )

    def tmpdirs_now(self):
        return {p.name for p in Path("/tmp").glob("tmp.*")}

    def bucket_keys(self):
        return sorted(
            str(p.relative_to(self.bucket))
            for p in self.bucket.rglob("*") if p.is_file()
        )


class ConfigAndDownloadTests(RestoreTestBase):
    def test_missing_target_url_refused(self):
        r = self.run_restore(remove_env=("RESTORE_DATABASE_URL",))
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("RESTORE_DATABASE_URL", r.stderr)

    def test_missing_confirm_refused(self):
        r = self.run_restore(remove_env=("RESTORE_CONFIRM",))
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("RESTORE_CONFIRM", r.stderr)

    def test_confirm_mismatch_refused(self):
        r = self.run_restore(extra_env={"RESTORE_CONFIRM": "wrong_db_name"})
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("refusing to restore", r.stderr)

    def test_missing_object_key_refused(self):
        r = subprocess.run(
            ["bash", str(RESTORE)], env=self.env,
            capture_output=True, text=True,
        )
        self.assertNotEqual(r.returncode, 0)

    def test_bad_object_key_pattern_refused(self):
        r = self.run_restore(key="daily/not-a-backup.bin")
        self.assertNotEqual(r.returncode, 0)

    def test_missing_backup_objects_fail(self):
        shutil.rmtree(self.bucket)
        self.bucket.mkdir()
        r = self.run_restore()
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("download", r.stderr.lower())


class IntegrityTests(RestoreTestBase):
    def test_incorrect_checksum_refused(self):
        enc = self.bucket / self.object_key
        enc.write_bytes(enc.read_bytes() + b"tampered")
        r = self.run_restore()
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("checksum", r.stderr.lower())

    def test_wrong_age_identity_fails_decrypt(self):
        r = self.run_restore(
            extra_env={"AGE_IDENTITY_FILE": str(self.identity_wrong)})
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("decrypt", r.stderr.lower())

    def test_corrupt_ciphertext_with_fixed_sidecar_fails_decrypt(self):
        enc = self.bucket / self.object_key
        data = bytearray(enc.read_bytes())
        data[50] ^= 0xFF
        enc.write_bytes(bytes(data))
        # regenerate sidecar so checksum passes and decryption is what fails
        digest = sh(["sha256sum", str(enc)]).stdout.split()[0]
        (self.bucket / f"{self.object_key}.sha256").write_text(
            f"{digest}  {enc.name}\n")
        r = self.run_restore()
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("decrypt", r.stderr.lower())

    def test_invalid_pg_dump_refused(self):
        # valid age encryption of a non-dump file, correct checksum
        fake = self.tmp / "notadump.bin"
        fake.write_bytes(b"this is not a pg_dump custom archive " * 10)
        key = "daily/kalakaar-20261203T000000Z.dump.age"
        make_backup_objects(self.bucket, key, fake, str(self.age_dir))
        r = self.run_restore(key=key)
        self.assertNotEqual(r.returncode, 0)
        self.assertTrue(
            "PGDMP" in r.stderr or "decrypt" in r.stderr.lower()
            or "magic" in r.stderr.lower(),
            r.stderr,
        )

    def test_failed_pg_connection_refused(self):
        bad_url = db_url(self.target_db).replace(
            ":5433", ":1").replace(":5432", ":1")
        # port 1 is never listening
        r = self.run_restore(extra_env={"RESTORE_DATABASE_URL": bad_url})
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("connect", r.stderr.lower())


class RestoreBehaviourTests(RestoreTestBase):
    def test_restore_into_nonempty_target_fails(self):
        psql_sql("CREATE TABLE content_project (id integer)",
                 url=db_url(self.target_db))
        r = self.run_restore()
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("pg_restore", r.stderr.lower())

    def test_successful_restore_into_disposable_db(self):
        before = self.tmpdirs_now()
        r = self.run_restore()
        self.assertEqual(r.returncode, 0, r.stderr + r.stdout)
        self.assertIn("restore complete", r.stdout)
        # independent verification straight against the target
        out = psql_sql(
            "SELECT count(*) FROM django_migrations", url=db_url(self.target_db)
        ).stdout.strip()
        self.assertGreater(int(out), 0)
        tables = psql_sql(
            "SELECT count(*) FROM pg_tables WHERE schemaname='public' AND "
            "tablename IN ('django_migrations','content_consultationrequest',"
            "'content_project','whatsapp_whatsappclick','auth_user')",
            url=db_url(self.target_db)).stdout.strip()
        self.assertEqual(tables, "5")
        cons = psql_sql(
            "SELECT count(*) FROM content_consultationrequest",
            url=db_url(self.target_db)).stdout.strip()
        self.assertEqual(cons, "1")
        # no new plaintext temp dirs leaked
        self.assertEqual(self.tmpdirs_now(), before)

    def test_temp_cleanup_on_failure(self):
        before = self.tmpdirs_now()
        # force failure: wrong identity
        r = self.run_restore(
            extra_env={"AGE_IDENTITY_FILE": str(self.identity_wrong)})
        self.assertNotEqual(r.returncode, 0)
        self.assertEqual(self.tmpdirs_now(), before)

    def test_missing_schema_detected_by_verification(self):
        r = self.run_restore(key=self.object_key2)
        self.assertNotEqual(r.returncode, 0)
        # verification must surface the missing table, not silently pass
        self.assertTrue(
            "4/5" in r.stdout or "verification" in r.stderr.lower(),
            r.stdout + r.stderr,
        )


if __name__ == "__main__":
    unittest.main(verbosity=2)
