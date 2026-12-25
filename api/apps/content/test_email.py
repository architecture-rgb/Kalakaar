"""Stage N2 — Resend provider adapter and studio-alert builder tests.

All network access is mocked; no live Resend calls are ever made.
"""

import io
import json
import urllib.error
from unittest import mock

from django.test import TestCase, override_settings

from .models import (
    ConsultationNotification,
    ConsultationRequest,
    NotificationStatus,
    NotificationType,
)
from .notifications import (
    EmailConcurrentIdempotentError,
    EmailConfigError,
    EmailInvalidIdempotentError,
    EmailMalformedResponseError,
    EmailNetworkError,
    EmailProviderError,
    EmailRateLimitError,
    EmailTimeoutError,
    ResendProvider,
    build_studio_alert,
    send_studio_alert,
    studio_alert_config,
)


def make_notification(**consultation_kwargs):
    defaults = {
        "name": "Email Client",
        "phone": "+91 82391 46691",
        "email": "client@example.com",
        "project_type": "new_residential",
        "project_location": "Darbhanga",
        "project_area": "2400 sqft",
        "project_stage": "planning",
        "message": "We want a courtyard house.",
        "locale": "en",
    }
    defaults.update(consultation_kwargs)
    req = ConsultationRequest.objects.create(**defaults)
    return ConsultationNotification.objects.create(
        consultation=req,
        notification_type=NotificationType.STUDIO_ALERT,
        status=NotificationStatus.PENDING,
    )


def ok_response(payload_id="re_123"):
    body = json.dumps({"id": payload_id}).encode()
    resp = mock.Mock()
    resp.status = 200
    resp.read.return_value = body
    resp.__enter__ = lambda s: s
    resp.__exit__ = lambda s, *a: False
    return resp


def http_error(code, name="validation_error"):
    body = json.dumps({"name": name, "message": "secret detail"}).encode()
    return urllib.error.HTTPError(
        "https://api.resend.com/emails", code, "err", {}, io.BytesIO(body)
    )


class FakeOpener:
    """Captures the request and returns a canned response/raises."""

    def __init__(self, result=None, error=None):
        self.result = result
        self.error = error
        self.requests = []

    def __call__(self, request, timeout=None):
        self.requests.append((request, timeout))
        if self.error is not None:
            raise self.error
        return self.result


class ResendProviderPayloadTests(TestCase):
    def setUp(self):
        self.opener = FakeOpener(result=ok_response("re_abc"))
        self.provider = ResendProvider(
            "re_test_key", "studio@example.com", opener=self.opener
        )

    def test_request_payload_shape(self):
        result = self.provider.send(
            to=["studio@example.com"],
            subject="New enquiry",
            text="body",
            reply_to="client@example.com",
            idempotency_key="studio-alert/abc",
        )
        self.assertEqual(result.provider_email_id, "re_abc")
        self.assertEqual(result.status, 200)

        request, timeout = self.opener.requests[0]
        self.assertEqual(request.full_url, "https://api.resend.com/emails")
        self.assertEqual(request.get_method(), "POST")
        self.assertEqual(timeout, 10.0)
        payload = json.loads(request.data.decode())
        self.assertEqual(payload["from"], "studio@example.com")
        self.assertEqual(payload["to"], ["studio@example.com"])
        self.assertEqual(payload["subject"], "New enquiry")
        self.assertEqual(payload["text"], "body")
        self.assertEqual(payload["reply_to"], "client@example.com")
        self.assertEqual(
            request.get_header("Idempotency-key"), "studio-alert/abc"
        )
        self.assertTrue(
            request.get_header("Authorization").startswith("Bearer ")
        )

    def test_no_reply_to_omitted_when_absent(self):
        self.provider.send(to=["a@b.c"], subject="s", text="t")
        payload = json.loads(self.opener.requests[0][0].data.decode())
        self.assertNotIn("reply_to", payload)

    def test_rate_limit_raises_typed_error(self):
        opener = FakeOpener(error=http_error(429, "rate_limit_exceeded"))
        provider = ResendProvider("k", "f@x.com", opener=opener)
        with self.assertRaises(EmailRateLimitError) as ctx:
            provider.send(to=["a@b.c"], subject="s", text="t")
        self.assertEqual(ctx.exception.status, 429)

    def test_provider_error_raises_typed_error_without_message_body(self):
        opener = FakeOpener(error=http_error(422, "validation_error"))
        provider = ResendProvider("k", "f@x.com", opener=opener)
        with self.assertRaises(EmailProviderError) as ctx:
            provider.send(to=["a@b.c"], subject="s", text="t")
        self.assertEqual(ctx.exception.status, 422)
        # The provider's free-text message (which may echo fields) is
        # never propagated into the exception.
        self.assertNotIn("secret detail", str(ctx.exception))
        self.assertEqual(ctx.exception.provider_error, "validation_error")

    def test_timeout_raises_typed_error(self):
        import socket

        opener = FakeOpener(error=socket.timeout("timed out"))
        provider = ResendProvider("k", "f@x.com", opener=opener)
        with self.assertRaises(EmailTimeoutError):
            provider.send(to=["a@b.c"], subject="s", text="t")

    def test_network_failure_raises_typed_error(self):
        opener = FakeOpener(
            error=urllib.error.URLError("connection refused")
        )
        provider = ResendProvider("k", "f@x.com", opener=opener)
        with self.assertRaises(EmailNetworkError):
            provider.send(to=["a@b.c"], subject="s", text="t")


ENABLED = {
    "CONSULTATION_EMAIL_ENABLED": True,
    "RESEND_API_KEY": "re_secret",
    "RESEND_FROM_EMAIL": "studio@verified.example.com",
    "CONSULTATION_NOTIFY_TO": "architecture@studio.example.com",
}


class StudioAlertConfigTests(TestCase):
    def test_disabled_by_default_returns_none(self):
        with override_settings(CONSULTATION_EMAIL_ENABLED=False):
            self.assertIsNone(studio_alert_config())

    def test_enabled_with_full_config(self):
        with override_settings(**ENABLED):
            cfg = studio_alert_config()
        self.assertEqual(cfg.api_key, "re_secret")
        self.assertEqual(cfg.from_email, "studio@verified.example.com")
        self.assertEqual(
            cfg.notify_to, ("architecture@studio.example.com",)
        )

    def test_missing_config_fails_closed_naming_variables_only(self):
        with override_settings(
            CONSULTATION_EMAIL_ENABLED=True,
            RESEND_API_KEY="",
            RESEND_FROM_EMAIL="",
            CONSULTATION_NOTIFY_TO="",
        ):
            with self.assertRaises(EmailConfigError) as ctx:
                studio_alert_config()
        message = str(ctx.exception)
        for name in (
            "RESEND_API_KEY",
            "RESEND_FROM_EMAIL",
            "CONSULTATION_NOTIFY_TO",
        ):
            self.assertIn(name, message)
        self.assertNotIn("re_secret", message)

    def test_comma_separated_recipients(self):
        with override_settings(
            **{**ENABLED, "CONSULTATION_NOTIFY_TO": "a@x.com, b@y.com"}
        ):
            cfg = studio_alert_config()
        self.assertEqual(cfg.notify_to, ("a@x.com", "b@y.com"))


class StudioAlertBuilderTests(TestCase):
    def test_subject_and_reply_to(self):
        notif = make_notification()
        subject, body, reply_to = build_studio_alert(
            notif.consultation, str(notif.pk)
        )
        self.assertIn("Email Client", subject)
        self.assertIn("New residential architecture", subject)
        self.assertEqual(reply_to, "client@example.com")
        for expected in (
            notif.consultation.name,
            notif.consultation.phone,
            "client@example.com",
            "Darbhanga",
            "2400 sqft",
            "We want a courtyard house.",
            str(notif.pk),
        ):
            self.assertIn(expected, body)

    def test_reply_to_omitted_without_valid_email(self):
        notif = make_notification(email="")
        _, _, reply_to = build_studio_alert(
            notif.consultation, str(notif.pk)
        )
        self.assertIsNone(reply_to)

    def test_no_pii_in_provider_or_logs_on_success(self):
        notif = make_notification()
        provider = mock.Mock()
        provider.send.return_value = mock.Mock(
            provider_email_id="re_x", status=200
        )
        with override_settings(**ENABLED), self.assertLogs(
            "apps.content.notifications", level="INFO"
        ) as logs:
            result = send_studio_alert(notif, provider=provider)
        self.assertTrue(result.delivered)
        self.assertEqual(result.provider_email_id, "re_x")
        call = provider.send.call_args
        self.assertEqual(
            call.kwargs["idempotency_key"], f"studio-alert/{notif.pk}"
        )
        self.assertEqual(
            call.kwargs["to"], ["architecture@studio.example.com"]
        )
        # Only the notification UUID and provider id may appear in logs.
        for record in logs.output:
            self.assertNotIn(notif.consultation.phone, record)
            self.assertNotIn(notif.consultation.name, record)
            self.assertNotIn(notif.consultation.email, record)
            self.assertNotIn(notif.consultation.message, record)


class SendStudioAlertTests(TestCase):
    def test_disabled_never_sends(self):
        notif = make_notification()
        provider = mock.Mock()
        with override_settings(CONSULTATION_EMAIL_ENABLED=False):
            result = send_studio_alert(notif, provider=provider)
        self.assertFalse(result.delivered)
        self.assertEqual(result.reason, "disabled")
        provider.send.assert_not_called()

    def test_enabled_missing_config_raises_before_send(self):
        notif = make_notification()
        provider = mock.Mock()
        with override_settings(
            CONSULTATION_EMAIL_ENABLED=True,
            RESEND_API_KEY="",
            RESEND_FROM_EMAIL="",
            CONSULTATION_NOTIFY_TO="",
        ):
            with self.assertRaises(EmailConfigError):
                send_studio_alert(notif, provider=provider)
        provider.send.assert_not_called()

    def test_delivery_does_not_touch_enquiry_or_outbox_state(self):
        notif = make_notification()
        before = (
            ConsultationRequest.objects.count(),
            ConsultationNotification.objects.count(),
        )
        provider = mock.Mock()
        provider.send.return_value = mock.Mock(
            provider_email_id="re_y", status=200
        )
        with override_settings(**ENABLED):
            send_studio_alert(notif, provider=provider)
        self.assertEqual(
            before,
            (
                ConsultationRequest.objects.count(),
                ConsultationNotification.objects.count(),
            ),
        )
        notif.refresh_from_db()
        self.assertEqual(notif.status, NotificationStatus.PENDING)


def raw_response(body: bytes, status: int = 200):
    resp = mock.Mock()
    resp.status = status
    resp.read.return_value = body
    resp.__enter__ = lambda s: s
    resp.__exit__ = lambda s, *a: False
    return resp


class MalformedResponseTests(TestCase):
    def provider_with(self, body: bytes):
        opener = FakeOpener(result=raw_response(body))
        return ResendProvider("k", "f@x.com", opener=opener)

    def assert_malformed(self, body: bytes):
        provider = self.provider_with(body)
        with self.assertRaises(EmailMalformedResponseError) as ctx:
            provider.send(to=["a@b.c"], subject="s", text="t")
        # No body content may leak into the exception.
        self.assertNotIn("secret", str(ctx.exception))
        self.assertEqual(str(ctx.exception), "")

    def test_invalid_json_2xx(self):
        self.assert_malformed(b"this is not json")

    def test_non_object_json(self):
        self.assert_malformed(b"[1, 2, 3]")
        self.assert_malformed(b'"just a string"')

    def test_missing_id(self):
        self.assert_malformed(b'{"object": "email"}')

    def test_empty_and_non_string_id(self):
        self.assert_malformed(b'{"id": ""}')
        self.assert_malformed(b'{"id": 12345}')
        self.assert_malformed(b'{"id": null}')


class Idempotent409Tests(TestCase):
    def provider_with(self, name):
        opener = FakeOpener(error=http_error(409, name))
        return ResendProvider("k", "f@x.com", opener=opener)

    def test_concurrent_idempotent_is_retryable_subclass(self):
        provider = self.provider_with("concurrent_idempotent_requests")
        with self.assertRaises(EmailConcurrentIdempotentError) as ctx:
            provider.send(to=["a@b.c"], subject="s", text="t")
        self.assertEqual(ctx.exception.status, 409)
        self.assertIsInstance(ctx.exception, EmailProviderError)

    def test_invalid_idempotent_is_non_retryable_subclass(self):
        provider = self.provider_with("invalid_idempotent_request")
        with self.assertRaises(EmailInvalidIdempotentError) as ctx:
            provider.send(to=["a@b.c"], subject="s", text="t")
        self.assertEqual(ctx.exception.status, 409)
        self.assertIsInstance(ctx.exception, EmailProviderError)

    def test_other_409_is_generic_provider_error(self):
        provider = self.provider_with("something_else")
        with self.assertRaises(EmailProviderError) as ctx:
            provider.send(to=["a@b.c"], subject="s", text="t")
        self.assertNotIsInstance(
            ctx.exception,
            (EmailConcurrentIdempotentError, EmailInvalidIdempotentError),
        )


class TimeoutValidationTests(TestCase):
    BASE = dict(ENABLED)

    def config_with(self, value):
        with override_settings(**{**self.BASE, "RESEND_TIMEOUT_SECONDS": value}):
            return studio_alert_config()

    def test_valid_range_accepted(self):
        self.assertEqual(self.config_with("1").timeout_seconds, 1.0)
        self.assertEqual(self.config_with("60").timeout_seconds, 60.0)
        self.assertEqual(self.config_with("10.0").timeout_seconds, 10.0)

    def test_below_range_rejected(self):
        for bad in ("0", "0.5", "-3"):
            with self.assertRaises(EmailConfigError, msg=bad):
                self.config_with(bad)

    def test_above_range_rejected(self):
        for bad in ("61", "9999"):
            with self.assertRaises(EmailConfigError, msg=bad):
                self.config_with(bad)

    def test_non_numeric_and_infinite_rejected(self):
        for bad in ("abc", "inf", "-inf", "nan", ""):
            with self.assertRaises(EmailConfigError, msg=bad):
                self.config_with(bad)

    def test_error_names_variable_not_value(self):
        with self.assertRaises(EmailConfigError) as ctx:
            self.config_with("not-a-number-secret")
        self.assertIn("RESEND_TIMEOUT_SECONDS", str(ctx.exception))
        self.assertNotIn("not-a-number-secret", str(ctx.exception))

    def test_disabled_never_parses_timeout(self):
        # Delivery disabled → config short-circuits before validation;
        # a bad timeout value must not break disabled mode.
        with override_settings(
            CONSULTATION_EMAIL_ENABLED=False,
            RESEND_TIMEOUT_SECONDS="garbage",
        ):
            self.assertIsNone(studio_alert_config())


class SubjectSanitizationTests(TestCase):
    def test_crlf_and_whitespace_normalized(self):
        notif = make_notification(name="Evil\r\n Name\t With   Spaces")
        subject, _, _ = build_studio_alert(
            notif.consultation, str(notif.pk)
        )
        self.assertNotIn("\r", subject)
        self.assertNotIn("\n", subject)
        self.assertIn("Evil Name With Spaces", subject)
        # Original record untouched.
        notif.consultation.refresh_from_db()
        self.assertEqual(notif.consultation.name, "Evil\r\n Name\t With   Spaces")

    def test_long_name_capped(self):
        # name is varchar(120) in Postgres; exercise the cap via the
        # helper directly since the ORM rejects longer values on PG.
        from .notifications import _subject_safe_name

        capped = _subject_safe_name("X" * 500)
        self.assertLessEqual(len(capped), 200)
        self.assertTrue(capped.endswith("…"))
        # And a max-length real name flows through unmodified.
        notif = make_notification(name="Y" * 120)
        subject, _, _ = build_studio_alert(
            notif.consultation, str(notif.pk)
        )
        self.assertIn("Y" * 120, subject)


class ReplyToValidationTests(TestCase):
    def test_invalid_email_suppresses_reply_to(self):
        notif = make_notification(email="notanemail")
        _, _, reply_to = build_studio_alert(
            notif.consultation, str(notif.pk)
        )
        self.assertIsNone(reply_to)
