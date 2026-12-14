from django.core.cache import cache
from django.test import TestCase
from rest_framework.test import APIClient

from .models import WhatsAppClick
from .providers import MockWhatsAppProvider, WhatsAppProvider
from .services import get_provider, send_text_message

URL = "/api/v1/whatsapp/clicks/"

VALID = {
    "page_path": "/projects/aranya-courtyard-house",
    "locale": "en",
    "cta_type": "project",
    "project_slug": "aranya-courtyard-house",
}


class ProviderTests(TestCase):
    def test_provider_contract(self):
        provider = get_provider()
        self.assertIsInstance(provider, WhatsAppProvider)
        self.assertEqual(provider.name, "mock")

    def test_mock_never_claims_delivery(self):
        result = send_text_message("+919999999999", "hello")
        self.assertEqual(result.status, "simulated")
        self.assertFalse(result.delivered)
        self.assertIn("mock", result.detail)

    def test_mock_is_deterministic_and_stateless(self):
        p = MockWhatsAppProvider()
        r1 = p.send_text_message("123", "hi")
        r2 = p.send_text_message("123", "hi")
        self.assertEqual(r1.detail, r2.detail)


class WhatsAppClickEndpointTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        cache.clear()

    def test_valid_click_persists_minimal_receipt(self):
        response = self.client.post(URL, VALID, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json(), {"status": "recorded"})
        click = WhatsAppClick.objects.get()
        self.assertEqual(click.page_path, VALID["page_path"])
        self.assertEqual(click.cta_type, "project")
        self.assertEqual(click.locale, "en")
        self.assertEqual(click.project_slug, "aranya-courtyard-house")

    def test_click_is_not_an_enquiry(self):
        self.client.post(URL, VALID, format="json")
        # Clicks live in their own table; no ConsultationRequest is created.
        from apps.content.models import ConsultationRequest

        self.assertEqual(ConsultationRequest.objects.count(), 0)
        self.assertEqual(WhatsAppClick.objects.count(), 1)

    def test_no_pii_stored(self):
        self.client.post(
            URL,
            {
                **VALID,
                "phone": "+919999999999",
                "email": "x@y.z",
                "name": "Test",
                "ip": "1.2.3.4",
            },
            format="json",
        )
        click = WhatsAppClick.objects.get()
        for field in ("phone", "email", "name", "ip", "message"):
            self.assertFalse(hasattr(click, field))

    def test_missing_required_fields_rejected(self):
        for field in ("page_path", "locale", "cta_type"):
            payload = {k: v for k, v in VALID.items() if k != field}
            response = self.client.post(URL, payload, format="json")
            self.assertEqual(response.status_code, 400, field)

    def test_invalid_locale_rejected(self):
        response = self.client.post(URL, {**VALID, "locale": "fr"}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(WhatsAppClick.objects.count(), 0)

    def test_invalid_cta_rejected(self):
        response = self.client.post(
            URL, {**VALID, "cta_type": "enquiry"}, format="json"
        )
        self.assertEqual(response.status_code, 400)
        self.assertEqual(WhatsAppClick.objects.count(), 0)

    def test_full_url_page_path_rejected(self):
        for bad in (
            "https://evil.example/x",
            "http://localhost:3000/en",
            "//evil.example",
            "not-a-path",
            "/has space",
        ):
            response = self.client.post(
                URL, {**VALID, "page_path": bad}, format="json"
            )
            self.assertEqual(response.status_code, 400, bad)
        self.assertEqual(WhatsAppClick.objects.count(), 0)

    def test_bad_project_slug_and_service_rejected(self):
        response = self.client.post(
            URL, {**VALID, "project_slug": "Bad Slug!"}, format="json"
        )
        self.assertEqual(response.status_code, 400)
        response = self.client.post(
            URL, {**VALID, "service_id": "Turn Key!"}, format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_get_not_allowed(self):
        response = self.client.get(URL)
        self.assertEqual(response.status_code, 405)

    def test_rate_limited(self):
        # Scope is 30/hour; the 31st request from the same IP is throttled.
        for _ in range(30):
            response = self.client.post(URL, VALID, format="json")
            self.assertEqual(response.status_code, 201)
        response = self.client.post(URL, VALID, format="json")
        self.assertEqual(response.status_code, 429)
        self.assertEqual(WhatsAppClick.objects.count(), 30)

    def test_spoofed_leftmost_xff_cannot_rotate_throttle_identity(self):
        # NUM_PROXIES=1: identity = rightmost XFF (Render-appended client
        # IP). Varying the spoofed leftmost value must NOT evade the limit.
        for i in range(30):
            response = self.client.post(
                URL,
                VALID,
                format="json",
                HTTP_X_FORWARDED_FOR=f"198.51.100.{i + 1}, 203.0.113.7",
            )
            self.assertEqual(response.status_code, 201, i)
        response = self.client.post(
            URL,
            VALID,
            format="json",
            HTTP_X_FORWARDED_FOR="192.0.2.55, 203.0.113.7",
        )
        self.assertEqual(response.status_code, 429)
        # A genuinely different trusted client IP still gets its own bucket.
        response = self.client.post(
            URL,
            VALID,
            format="json",
            HTTP_X_FORWARDED_FOR="198.51.100.1, 203.0.113.8",
        )
        self.assertEqual(response.status_code, 201)
