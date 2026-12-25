from django.test import Client, TestCase, TransactionTestCase
from django.urls import reverse
from rest_framework.test import APIClient

from .models import (
    ConsultationNotification,
    ConsultationRequest,
    MediaAsset,
    Project,
)


def localized(en="Title", hi="Title"):
    return {"en": en, "hi": hi}


def make_media(**kwargs):
    defaults = {
        "url": "https://example.com/image.jpg",
        "media_kind": "photo",
        "alt": localized("Alt text"),
        "source": "studio archive",
        "usage_rights": "studio owned",
    }
    defaults.update(kwargs)
    return MediaAsset.objects.create(**defaults)


def make_project(**kwargs):
    defaults = {
        "slug": "test-house",
        "title": localized("Test House"),
        "summary": localized("A test project."),
        "content_type": "residential",
        "project_status": "concept",
        "kalakaar_role": "concept_design",
        "publication_status": "published",
    }
    defaults.update(kwargs)
    return Project.objects.create(**defaults)


class ProjectAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_list_returns_only_published(self):
        make_project(slug="published-one")
        make_project(slug="draft-one", publication_status="draft")
        make_project(slug="archived-one", publication_status="archived")

        response = self.client.get("/api/v1/projects/")
        self.assertEqual(response.status_code, 200)
        slugs = [p["slug"] for p in response.json()["results"]]
        self.assertEqual(slugs, ["published-one"])

    def test_detail_shape_matches_contract(self):
        media = make_media()
        project = make_project(cover_image=media, featured=True)
        project.gallery.add(media)

        response = self.client.get(
            reverse("content:project-detail", kwargs={"slug": project.slug})
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        for key in (
            "id",
            "slug",
            "title",
            "summary",
            "content_type",
            "category",
            "project_status",
            "kalakaar_role",
            "location",
            "featured",
            "cover_image",
            "gallery",
            "publication_status",
        ):
            self.assertIn(key, data)
        self.assertEqual(data["title"], {"en": "Test House", "hi": "Title"})
        self.assertEqual(data["cover_image"]["media_kind"], "photo")
        self.assertEqual(len(data["gallery"]), 1)

    def test_draft_detail_not_found(self):
        project = make_project(publication_status="draft")
        response = self.client.get(
            reverse("content:project-detail", kwargs={"slug": project.slug})
        )
        self.assertEqual(response.status_code, 404)

    def test_ai_generated_cannot_be_photo(self):
        with self.assertRaises(Exception):
            make_media(
                media_kind="photo",
                is_ai_generated=True,
                url="https://example.com/ai.jpg",
            ).full_clean()


class ConsultationRequestTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.url = "/api/v1/consultations/"
        # The consultation scope is throttled (5/hour); each test gets
        # a fresh throttle window.
        from django.core.cache import cache

        cache.clear()
        self.valid = {
            "name": "Test Client",
            "phone": "+91 82391 46691",
            "project_type": "new_residential",
        }

    def test_valid_submission_persists_and_returns_minimal_receipt(self):
        response = self.client.post(self.url, self.valid, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json(), {"status": "received"})
        obj = ConsultationRequest.objects.get()
        self.assertEqual(obj.name, "Test Client")
        self.assertEqual(obj.status, "new")

    def test_missing_required_fields_rejected(self):
        for field in ("name", "phone", "project_type"):
            payload = {k: v for k, v in self.valid.items() if k != field}
            response = self.client.post(self.url, payload, format="json")
            self.assertEqual(response.status_code, 400, field)

    def test_invalid_email_rejected(self):
        response = self.client.post(
            self.url, {**self.valid, "email": "not-an-email"}, format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_invalid_phone_and_type_rejected(self):
        response = self.client.post(
            self.url, {**self.valid, "phone": "abc"}, format="json"
        )
        self.assertEqual(response.status_code, 400)
        response = self.client.post(
            self.url, {**self.valid, "project_type": "landscaping"}, format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_honeypot_returns_201_without_saving(self):
        response = self.client.post(
            self.url, {**self.valid, "website": "http://spam.example"}, format="json"
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(ConsultationRequest.objects.count(), 0)

    def test_get_not_allowed(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 405)

    def test_internal_fields_not_settable_via_public_api(self):
        response = self.client.post(
            self.url,
            {
                **self.valid,
                "internal_notes": "staff only",
                "follow_up_at": "2030-01-01T00:00:00Z",
                "assigned_to": "1",
                "source": "evil",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        obj = ConsultationRequest.objects.get()
        self.assertEqual(obj.internal_notes, "")
        self.assertIsNone(obj.follow_up_at)
        self.assertIsNone(obj.assigned_to)
        self.assertEqual(obj.source, "consultation_page")
        # Public receipt stays minimal — no internal fields echoed.
        self.assertEqual(response.json(), {"status": "received"})


class ConsultationIdempotencyTests(TestCase):
    """client_request_id UUID makes retries safe (Step 12E)."""

    def setUp(self):
        self.client = APIClient()
        self.url = "/api/v1/consultations/"
        from django.core.cache import cache

        cache.clear()
        self.valid = {
            "name": "Retry Client",
            "phone": "+91 82391 46691",
            "project_type": "interior",
        }
        self.key = "3f6b1a2e-9c4d-4e8f-a1b2-c3d4e5f60718"  # gitleaks:allow — static test fixture, not a credential

    def test_first_submission_with_key_creates_one_row(self):
        response = self.client.post(
            self.url, {**self.valid, "client_request_id": self.key}, format="json"
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json(), {"status": "received"})
        obj = ConsultationRequest.objects.get()
        self.assertEqual(str(obj.client_request_id), self.key)

    def test_same_key_twice_creates_one_row_both_receipts(self):
        payload = {**self.valid, "client_request_id": self.key}
        r1 = self.client.post(self.url, payload, format="json")
        r2 = self.client.post(self.url, payload, format="json")
        self.assertEqual(r1.status_code, 201)
        self.assertEqual(r2.status_code, 201)
        self.assertEqual(r1.json(), {"status": "received"})
        self.assertEqual(r2.json(), {"status": "received"})
        self.assertEqual(ConsultationRequest.objects.count(), 1)

    def test_replay_receipt_contains_no_pii(self):
        payload = {
            **self.valid,
            "email": "person@example.com",
            "message": "secret message body",
            "client_request_id": self.key,
        }
        self.client.post(self.url, payload, format="json")
        replay = self.client.post(self.url, payload, format="json")
        self.assertEqual(set(replay.json().keys()), {"status"})

    def test_invalid_uuid_rejected_400(self):
        for bad in ("not-a-uuid", "12345", {"x": 1}):
            response = self.client.post(
                self.url,
                {**self.valid, "client_request_id": bad},
                format="json",
            )
            self.assertEqual(response.status_code, 400, bad)
        self.assertEqual(ConsultationRequest.objects.count(), 0)

    def test_missing_key_preserves_existing_behaviour(self):
        # Two keyless submissions are two distinct enquiries (NULLs do
        # not conflict under the unique constraint).
        r1 = self.client.post(self.url, self.valid, format="json")
        r2 = self.client.post(self.url, self.valid, format="json")
        self.assertEqual(r1.status_code, 201)
        self.assertEqual(r2.status_code, 201)
        self.assertEqual(ConsultationRequest.objects.count(), 2)
        self.assertIsNone(ConsultationRequest.objects.first().client_request_id)

    def test_null_key_records_remain_valid(self):
        # Pre-existing rows without a key must not break anything.
        legacy = ConsultationRequest.objects.create(
            name="Legacy", phone="+91 90000 00000", project_type="general"
        )
        self.assertIsNone(legacy.client_request_id)
        response = self.client.post(
            self.url, {**self.valid, "client_request_id": self.key}, format="json"
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(ConsultationRequest.objects.count(), 2)

    def test_honeypot_with_key_still_saves_nothing(self):
        response = self.client.post(
            self.url,
            {
                **self.valid,
                "website": "http://spam.example",
                "client_request_id": self.key,
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(ConsultationRequest.objects.count(), 0)
        # The key was never persisted, so a clean retry with the same
        # key is treated as a first submission.
        retry = self.client.post(
            self.url, {**self.valid, "client_request_id": self.key}, format="json"
        )
        self.assertEqual(retry.status_code, 201)
        self.assertEqual(ConsultationRequest.objects.count(), 1)

    def test_integrity_error_race_returns_receipt(self):
        # The "concurrent winner" row is already committed. We then hide
        # it from the view's first() lookup only (the race window), so
        # the real INSERT hits the DB unique constraint — a genuine
        # IntegrityError, not a mock.
        from unittest import mock

        ConsultationRequest.objects.create(
            name="Winner",
            phone="+91 8239146691",
            project_type="general",
            client_request_id=self.key,
        )
        real_filter = ConsultationRequest.objects.filter

        class RaceWindow:
            """first() pretends the winner isn't visible yet;
            exists() delegates to the real queryset."""

            def __init__(self, qs):
                self._qs = qs

            def first(self):
                return None

            def exists(self):
                return self._qs.exists()

        def fake_filter(*args, **kwargs):
            return RaceWindow(real_filter(*args, **kwargs))

        with mock.patch.object(
            ConsultationRequest.objects, "filter", side_effect=fake_filter
        ):
            response = self.client.post(
                self.url,
                {**self.valid, "client_request_id": self.key},
                format="json",
            )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json(), {"status": "received"})
        self.assertEqual(
            ConsultationRequest.objects.filter(
                client_request_id=self.key
            ).count(),
            1,
        )

    def test_replay_exempt_from_throttle_new_keys_still_limited(self):
        from unittest import mock

        from rest_framework.throttling import ScopedRateThrottle

        # ScopedRateThrottle.THROTTLE_RATES is a class attribute bound at
        # import time, so REST_FRAMEWORK override_settings cannot change
        # it — patch the dict it reads instead.
        with mock.patch.dict(
            ScopedRateThrottle.THROTTLE_RATES, {"consultation": "1/min"}
        ):
            # First submission consumes the single allowed request.
            r1 = self.client.post(
                self.url,
                {**self.valid, "client_request_id": self.key},
                format="json",
            )
            self.assertEqual(r1.status_code, 201)
            # Replay of the persisted key is exempt — must not 429.
            r2 = self.client.post(
                self.url,
                {**self.valid, "client_request_id": self.key},
                format="json",
            )
            self.assertEqual(r2.status_code, 201)
            # A brand-new key still hits the throttle.
            r3 = self.client.post(
                self.url,
                {
                    **self.valid,
                    "client_request_id": "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee",
                },
                format="json",
            )
            self.assertEqual(r3.status_code, 429)
            self.assertEqual(ConsultationRequest.objects.count(), 1)


class ConsultationIdempotencyConcurrencyTests(TransactionTestCase):
    """Genuine concurrent duplicates must collapse to one row.

    TransactionTestCase (not TestCase) so each worker thread's separate
    DB connection commits for real and the unique constraint is
    exercised; the test DB is flushed afterwards.
    """

    def test_concurrent_same_key_creates_one_row(self):
        import threading
        import uuid

        from rest_framework.test import APIClient

        key = str(uuid.uuid4())
        payload = {
            "name": "Concurrent Client",
            "phone": "+91 82391 46691",
            "project_type": "turnkey",
            "client_request_id": key,
        }
        results = []
        errors = []

        def worker():
            import time

            from django.db import OperationalError, connection

            try:
                client = APIClient()
                # SQLite serializes writers and can raise "database table
                # is locked" where Postgres would just block on the row
                # lock. Retrying mirrors what real clients do (the
                # frontend resubmits with the same idempotency key).
                for attempt in range(3):
                    try:
                        r = client.post(
                            "/api/v1/consultations/", payload, format="json"
                        )
                        results.append(r.status_code)
                        break
                    except OperationalError:
                        if attempt == 2:
                            raise
                        time.sleep(0.05 * (attempt + 1))
            except Exception as exc:  # noqa: BLE001 - surface in assertion
                errors.append(exc)
            finally:
                connection.close()

        threads = [threading.Thread(target=worker) for _ in range(4)]
        for t in threads:
            t.start()
        for t in threads:
            t.join(timeout=30)

        self.assertFalse(errors, errors)
        self.assertEqual(len(results), 4)
        self.assertTrue(all(code == 201 for code in results), results)
        self.assertEqual(
            ConsultationRequest.objects.filter(client_request_id=key).count(), 1
        )
        # The IntegrityError race path must not duplicate the outbox row
        # either — exactly one studio_alert per persisted enquiry.
        self.assertEqual(ConsultationNotification.objects.count(), 1)


class ThrottleProxyIdentityTests(TestCase):
    """NUM_PROXIES=1: throttle identity comes from the rightmost XFF
    address (the one Render's edge appends), so clients cannot rotate
    identities by prepending spoofed addresses (audit finding F2.1)."""

    def setUp(self):
        self.client = APIClient()
        self.url = "/api/v1/consultations/"
        from django.core.cache import cache

        cache.clear()
        self.valid = {
            "name": "Proxy Client",
            "phone": "+91 82391 46691",
            "project_type": "general",
        }

    def test_spoofed_leftmost_xff_shares_one_throttle_bucket(self):
        # Scope is 5/hour. Five requests with DIFFERENT spoofed leftmost
        # XFF values but the SAME trusted rightmost client IP must share
        # one bucket — the sixth is throttled.
        for i in range(5):
            response = self.client.post(
                self.url,
                self.valid,
                format="json",
                HTTP_X_FORWARDED_FOR=f"198.51.100.{i + 1}, 203.0.113.7",
            )
            self.assertEqual(response.status_code, 201, i)
        response = self.client.post(
            self.url,
            self.valid,
            format="json",
            HTTP_X_FORWARDED_FOR="192.0.2.99, 203.0.113.7",
        )
        self.assertEqual(response.status_code, 429)

    def test_different_trusted_client_ip_gets_own_bucket(self):
        for _ in range(5):
            self.client.post(
                self.url,
                self.valid,
                format="json",
                HTTP_X_FORWARDED_FOR="198.51.100.1, 203.0.113.7",
            )
        # A different rightmost (trusted) IP is a different identity —
        # still allowed.
        response = self.client.post(
            self.url,
            self.valid,
            format="json",
            HTTP_X_FORWARDED_FOR="198.51.100.1, 203.0.113.8",
        )
        self.assertEqual(response.status_code, 201)

    def test_throttle_scopes_and_rates_unchanged(self):
        from rest_framework.settings import api_settings

        self.assertEqual(
            api_settings.DEFAULT_THROTTLE_RATES["consultation"], "5/hour"
        )
        self.assertEqual(
            api_settings.DEFAULT_THROTTLE_RATES["whatsapp_click"], "30/hour"
        )
        from apps.whatsapp.views import WhatsAppClickView

        from .views import ConsultationRequestView

        self.assertEqual(ConsultationRequestView.throttle_scope, "consultation")
        self.assertEqual(WhatsAppClickView.throttle_scope, "whatsapp_click")


class ProjectOrderingTests(TestCase):
    """ordering_fields allowlist: scalar fields only — gallery (M2M),
    JSONFields and arbitrary names must be ignored safely (audit F2.2)."""

    def setUp(self):
        self.client = APIClient()
        media_a = make_media(url="https://example.com/a.jpg")
        media_b = make_media(url="https://example.com/b.jpg")
        # Two gallery items on one project: ordering by the M2M would
        # duplicate the row without the allowlist.
        p1 = make_project(slug="aaa-first", featured=True)
        p1.gallery.add(media_a, media_b)
        make_project(slug="bbb-second", featured=False)
        make_project(slug="ccc-third", featured=False)
        make_project(slug="draft-hidden", publication_status="draft")

    def _slugs(self, response):
        return [p["slug"] for p in response.json()["results"]]

    def test_allowed_ordering_fields_work(self):
        response = self.client.get("/api/v1/projects/?ordering=slug")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            self._slugs(response), ["aaa-first", "bbb-second", "ccc-third"]
        )

        response = self.client.get("/api/v1/projects/?ordering=-featured")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self._slugs(response)[0], "aaa-first")

    def test_gallery_ordering_ignored_no_duplicates(self):
        response = self.client.get("/api/v1/projects/?ordering=gallery")
        self.assertEqual(response.status_code, 200)
        results = response.json()["results"]
        self.assertEqual(len(results), 3)
        self.assertEqual(len({p["id"] for p in results}), 3)

    def test_jsonfield_and_invalid_ordering_ignored(self):
        for param in ("title", "summary", "location", "bogus", "-gallery"):
            response = self.client.get(f"/api/v1/projects/?ordering={param}")
            self.assertEqual(response.status_code, 200, param)
            results = response.json()["results"]
            self.assertEqual(len(results), 3, param)
            self.assertEqual(len({p["id"] for p in results}), 3, param)

    def test_published_only_intact_under_ordering(self):
        response = self.client.get("/api/v1/projects/?ordering=-created_at")
        self.assertEqual(response.status_code, 200)
        self.assertNotIn("draft-hidden", self._slugs(response))


class ConsultationLeadManagementTests(TestCase):
    """Internal lead fields on ConsultationRequest (staff/admin side)."""

    def test_new_fields_persist_with_defaults(self):
        from django.utils import timezone

        req = ConsultationRequest.objects.create(
            name="Lead",
            phone="+91 8239146691",
            project_type="interior",
        )
        self.assertEqual(req.internal_notes, "")
        self.assertIsNone(req.follow_up_at)
        self.assertIsNone(req.assigned_to)
        self.assertEqual(req.source, "consultation_page")
        self.assertEqual(req.status, "new")

        req.internal_notes = "Called client, wants site visit."
        req.follow_up_at = timezone.now()
        req.save()
        req.refresh_from_db()
        self.assertEqual(req.internal_notes, "Called client, wants site visit.")
        self.assertIsNotNone(req.follow_up_at)

    def test_updated_at_changes_on_save(self):
        import time

        req = ConsultationRequest.objects.create(
            name="Lead", phone="+91 8239146691", project_type="general"
        )
        first = req.updated_at
        self.assertIsNotNone(first)
        time.sleep(0.01)
        req.internal_notes = "note"
        req.save()
        req.refresh_from_db()
        self.assertGreater(req.updated_at, first)


class ConsultationAdminTests(TestCase):
    def setUp(self):
        from django.contrib.auth import get_user_model

        User = get_user_model()
        self.staff = User.objects.create_superuser(
            username="staff", email="staff@example.com", password="pw"
        )
        self.client = Client()
        self.client.force_login(self.staff)
        self.req = ConsultationRequest.objects.create(
            name="Admin Lead",
            phone="+91 8239146691",
            project_type="turnkey",
            internal_notes="VIP",
        )

    def test_admin_changelist_renders(self):
        response = self.client.get("/admin/content/consultationrequest/")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Admin Lead")

    def test_admin_change_form_shows_management_fields(self):
        response = self.client.get(
            f"/admin/content/consultationrequest/{self.req.pk}/change/"
        )
        self.assertEqual(response.status_code, 200)
        for label in (
            "Internal notes",
            "Follow up at",
            "Assigned to",
            "Source",
        ):
            self.assertContains(response, label)


class ConsultationNotificationOutboxTests(TestCase):
    """Stage N1 — transactional outbox persistence for studio alerts."""

    def setUp(self):
        from django.core.cache import cache

        cache.clear()
        self.client = APIClient()
        self.url = "/api/v1/consultations/"
        self.valid = {
            "name": "Notify Client",
            "phone": "+91 82391 46691",
            "project_type": "interior",
        }

    def _post(self, payload=None, **kwargs):
        return self.client.post(self.url, payload or self.valid, format="json", **kwargs)

    def test_new_enquiry_creates_one_pending_studio_notification(self):
        response = self._post()
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json(), {"status": "received"})
        req = ConsultationRequest.objects.get()
        notif = ConsultationNotification.objects.get()
        self.assertEqual(notif.consultation_id, req.id)
        self.assertEqual(notif.notification_type, "studio_alert")
        self.assertEqual(notif.status, "pending")
        self.assertEqual(notif.attempt_count, 0)
        self.assertIsNone(notif.next_attempt_at)
        self.assertIsNone(notif.sent_at)
        self.assertIsNone(notif.last_attempted_at)
        self.assertEqual(notif.last_error, "")

    def test_notification_failure_rolls_back_enquiry(self):
        from unittest import mock

        with mock.patch(
            "apps.content.views.create_studio_notification",
            side_effect=RuntimeError("outbox unavailable"),
        ):
            with self.assertRaises(RuntimeError):
                self._post()
        self.assertEqual(ConsultationRequest.objects.count(), 0)
        self.assertEqual(ConsultationNotification.objects.count(), 0)

    def test_honeypot_creates_neither_enquiry_nor_notification(self):
        response = self._post({**self.valid, "website": "http://spam.example"})
        self.assertEqual(response.status_code, 201)
        self.assertEqual(ConsultationRequest.objects.count(), 0)
        self.assertEqual(ConsultationNotification.objects.count(), 0)

    def test_invalid_submission_creates_neither(self):
        bad = {k: v for k, v in self.valid.items() if k != "phone"}
        response = self._post(bad)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(ConsultationRequest.objects.count(), 0)
        self.assertEqual(ConsultationNotification.objects.count(), 0)

    def test_replayed_key_does_not_duplicate_notification(self):
        key = "3f6b1a2e-9c4d-4e8f-a1b2-c3d4e5f60718"
        first = self._post({**self.valid, "client_request_id": key})
        second = self._post({**self.valid, "client_request_id": key})
        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 201)
        self.assertEqual(ConsultationRequest.objects.count(), 1)
        self.assertEqual(ConsultationNotification.objects.count(), 1)

    def test_keyless_retries_create_separate_enquiries_by_design(self):
        # Without a client key each POST is a distinct logical submission.
        self._post()
        self._post()
        self.assertEqual(ConsultationRequest.objects.count(), 2)
        self.assertEqual(ConsultationNotification.objects.count(), 2)

    def test_second_notification_type_allowed_for_same_enquiry(self):
        req = ConsultationRequest.objects.create(
            name="Direct", phone="+91 9000000000", project_type="general"
        )
        ConsultationNotification.objects.create(
            consultation=req, notification_type="studio_alert"
        )
        # A different type for the same consultation must not violate
        # the (consultation, notification_type) uniqueness rule.
        ConsultationNotification.objects.create(
            consultation=req, notification_type="customer_receipt"
        )
        self.assertEqual(req.notifications.count(), 2)
        # But the same type cannot be duplicated.
        from django.db import IntegrityError, transaction

        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                ConsultationNotification.objects.create(
                    consultation=req, notification_type="studio_alert"
                )

    def test_historical_enquiry_replay_creates_no_notification(self):
        # Rows predating the outbox have no notification; replaying their
        # key must return the receipt without back-filling one.
        req = ConsultationRequest.objects.create(
            name="Legacy",
            phone="+91 9000000001",
            project_type="general",
            client_request_id="11111111-2222-3333-4444-555555555555",
        )
        response = self._post(
            {**self.valid, "client_request_id": str(req.client_request_id)}
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(ConsultationRequest.objects.count(), 1)
        self.assertEqual(ConsultationNotification.objects.count(), 0)

    def test_admin_inline_registered_readonly(self):
        from django.contrib import admin

        from .admin import ConsultationNotificationInline, ConsultationRequestAdmin

        self.assertIn(ConsultationNotificationInline, ConsultationRequestAdmin.inlines)
        self.assertTrue(
            all(f in ConsultationNotificationInline.readonly_fields
                for f in ConsultationNotificationInline.fields)
        )
