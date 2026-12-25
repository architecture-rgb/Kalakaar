"""Stage N3 — outbox dispatcher tests. All provider calls mocked."""

import unittest
from datetime import timedelta
from unittest import mock

from django.db import connection
from django.test import TestCase, TransactionTestCase, override_settings
from django.utils import timezone

from . import notifications as notif
from .dispatch import (
    LEASE_SECONDS,
    MAX_ATTEMPTS,
    RETRY_WINDOW,
    claim_batch,
    dispatch_due_notifications,
)
from .models import (
    ConsultationNotification,
    ConsultationRequest,
    NotificationStatus,
    NotificationType,
)
from .test_email import ENABLED, make_notification


def send_ok():
    return notif.SendResult(provider_email_id="re_test", status=200)


class FakeProvider:
    """Stand-in for ResendProvider; records calls and in-transaction state."""

    def __init__(self, behavior=None):
        self.behavior = behavior if behavior is not None else send_ok()
        self.calls = []
        self.in_atomic = []

    def send(self, **kwargs):
        self.calls.append(kwargs)
        self.in_atomic.append(connection.in_atomic_block)
        if isinstance(self.behavior, Exception):
            raise self.behavior
        return self.behavior


def provider_error(status, name="validation_error"):
    return notif.EmailProviderError(status, name)


class DispatchBase(TestCase):
    def setUp(self):
        from django.core.cache import cache

        cache.clear()
        self.cfg = {
            **ENABLED,
            "RESEND_TIMEOUT_SECONDS": "10.0",
        }

    def run_dispatch(self, provider=None, **kwargs):
        with override_settings(**self.cfg):
            return dispatch_due_notifications(provider=provider, **kwargs)


class DisabledAndDryRunTests(DispatchBase):
    def test_disabled_claims_and_sends_nothing(self):
        n = make_notification()
        provider = FakeProvider()
        with override_settings(CONSULTATION_EMAIL_ENABLED=False):
            stats = dispatch_due_notifications(provider=provider)
        self.assertTrue(stats.disabled)
        self.assertEqual(provider.calls, [])
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.PENDING)
        self.assertEqual(n.attempt_count, 0)

    def test_dry_run_counts_without_claiming(self):
        make_notification()
        provider = FakeProvider()
        stats = self.run_dispatch(provider=provider, dry_run=True)
        self.assertTrue(stats.dry_run)
        self.assertEqual(stats.due, 1)
        self.assertEqual(provider.calls, [])
        n = ConsultationNotification.objects.get()
        self.assertEqual(n.status, NotificationStatus.PENDING)
        self.assertEqual(n.attempt_count, 0)


class SendOutcomeTests(DispatchBase):
    def test_due_null_next_attempt_sent(self):
        n = make_notification()
        provider = FakeProvider()
        stats = self.run_dispatch(provider=provider)
        self.assertEqual(stats.sent, 1)
        self.assertEqual(len(provider.calls), 1)
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.SENT)
        self.assertIsNotNone(n.sent_at)
        self.assertIsNotNone(n.payload_fingerprint)
        self.assertEqual(n.attempt_count, 1)
        self.assertEqual(n.last_error_code, "")
        self.assertEqual(
            provider.calls[0]["idempotency_key"], f"studio-alert/{n.pk}"
        )

    def test_future_next_attempt_skipped(self):
        n = make_notification()
        ConsultationNotification.objects.filter(pk=n.pk).update(
            next_attempt_at=timezone.now() + timedelta(hours=1)
        )
        provider = FakeProvider()
        stats = self.run_dispatch(provider=provider)
        self.assertEqual(stats.claimed, 0)
        self.assertEqual(provider.calls, [])

    def test_sent_row_never_resent(self):
        make_notification()
        provider = FakeProvider()
        self.run_dispatch(provider=provider)
        stats2 = self.run_dispatch(provider=provider)
        self.assertEqual(stats2.claimed, 0)
        self.assertEqual(len(provider.calls), 1)


class ProviderTransactionTests(TransactionTestCase):
    """Must run outside TestCase's wrapping transaction to observe real
    commit boundaries."""

    def test_provider_called_outside_transaction(self):
        import time

        from django.db import OperationalError

        make_notification()
        provider = FakeProvider()
        cfg = {**ENABLED, "RESEND_TIMEOUT_SECONDS": "10.0"}
        # SQLite serializes writers; retry lock errors like real clients.
        for attempt in range(3):
            try:
                with override_settings(**cfg):
                    dispatch_due_notifications(provider=provider)
                break
            except OperationalError:
                if attempt == 2:
                    raise
                time.sleep(0.05 * (attempt + 1))
        self.assertEqual(provider.in_atomic, [False])


class RetryPolicyTests(DispatchBase):
    def _run_with_error(self, exc, **notif_updates):
        n = make_notification()
        if notif_updates:
            ConsultationNotification.objects.filter(pk=n.pk).update(
                **notif_updates
            )
        provider = FakeProvider(behavior=exc)
        stats = self.run_dispatch(provider=provider)
        n.refresh_from_db()
        return n, stats

    def test_429_schedules_retry(self):
        n, stats = self._run_with_error(
            notif.EmailRateLimitError(429, "rate_limit_exceeded")
        )
        self.assertEqual(stats.retried, 1)
        self.assertEqual(n.status, NotificationStatus.PENDING)
        self.assertEqual(n.last_error_code, "rate_limited")
        self.assertGreater(n.next_attempt_at, timezone.now())
        self.assertEqual(n.attempt_count, 1)

    def test_5xx_schedules_retry(self):
        n, _ = self._run_with_error(provider_error(503, "internal_error"))
        self.assertEqual(n.status, NotificationStatus.PENDING)
        self.assertEqual(n.last_error_code, "provider_5xx")

    def test_4xx_is_terminal(self):
        n, stats = self._run_with_error(provider_error(422, "validation_error"))
        self.assertEqual(stats.failed, 1)
        self.assertEqual(n.status, NotificationStatus.FAILED)
        self.assertEqual(n.last_error_code, "provider_4xx")
        self.assertIsNone(n.next_attempt_at)

    def test_invalid_idempotent_409_terminal(self):
        n, stats = self._run_with_error(
            notif.EmailInvalidIdempotentError(409, "invalid_idempotent_request")
        )
        self.assertEqual(stats.failed, 1)
        self.assertEqual(n.status, NotificationStatus.FAILED)
        self.assertEqual(n.last_error_code, "invalid_idempotent")

    def test_network_error_retries(self):
        n, _ = self._run_with_error(notif.EmailNetworkError())
        self.assertEqual(n.status, NotificationStatus.PENDING)
        self.assertEqual(n.last_error_code, "network_error")

    def test_timeout_ambiguous_retries_within_window(self):
        n, _ = self._run_with_error(notif.EmailTimeoutError())
        self.assertEqual(n.status, NotificationStatus.PENDING)
        self.assertEqual(n.last_error_code, "timeout")

    def test_malformed_response_retries_within_window(self):
        n, _ = self._run_with_error(notif.EmailMalformedResponseError())
        self.assertEqual(n.status, NotificationStatus.PENDING)
        self.assertEqual(n.last_error_code, "malformed_response")

    def test_max_attempts_terminal(self):
        old = timezone.now() - timedelta(hours=1)
        n, stats = self._run_with_error(
            provider_error(503),
            attempt_count=MAX_ATTEMPTS - 1,
        )
        # claim increments to MAX_ATTEMPTS → outcome is max_attempts.
        self.assertEqual(n.attempt_count, MAX_ATTEMPTS)
        self.assertEqual(n.status, NotificationStatus.FAILED)
        self.assertEqual(n.last_error_code, "max_attempts")

    def test_max_age_terminal(self):
        old = timezone.now() - timedelta(hours=24)
        n = make_notification()
        ConsultationNotification.objects.filter(pk=n.pk).update(
            created_at=old
        )
        provider = FakeProvider(behavior=provider_error(503))
        stats = self.run_dispatch(provider=provider)
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.FAILED)
        self.assertEqual(n.last_error_code, "max_age")

    def test_ambiguous_past_window_goes_to_review(self):
        old = timezone.now() - (RETRY_WINDOW + timedelta(hours=1))
        n = make_notification()
        ConsultationNotification.objects.filter(pk=n.pk).update(
            created_at=old
        )
        provider = FakeProvider(behavior=notif.EmailTimeoutError())
        stats = self.run_dispatch(provider=provider)
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.REVIEW)
        self.assertEqual(n.last_error_code, "ambiguous_expired")
        self.assertEqual(stats.review, 1)

    def test_config_error_terminal(self):
        n, stats = self._run_with_error(notif.EmailConfigError("missing X"))
        self.assertEqual(n.status, NotificationStatus.FAILED)
        self.assertEqual(n.last_error_code, "config_error")

    def test_no_pii_in_last_error(self):
        n, _ = self._run_with_error(provider_error(422))
        n.refresh_from_db()
        self.assertNotIn(n.consultation.phone, n.last_error)
        self.assertNotIn(n.consultation.name, n.last_error)
        self.assertNotIn(n.consultation.email, n.last_error)

    def test_failure_leaves_consultation_intact(self):
        n = make_notification()
        provider = FakeProvider(behavior=provider_error(503))
        self.run_dispatch(provider=provider)
        self.assertEqual(ConsultationRequest.objects.count(), 1)
        n.refresh_from_db()
        self.assertEqual(n.consultation.name, "Email Client")


class PayloadIntegrityTests(DispatchBase):
    def test_payload_change_detected_and_reviewed(self):
        n = make_notification()
        # First attempt fails retryably → fingerprint stored, stays pending.
        provider = FakeProvider(behavior=provider_error(503))
        self.run_dispatch(provider=provider)
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.PENDING)
        self.assertTrue(n.payload_fingerprint)
        # Enquiry data changes before the next attempt.
        ConsultationRequest.objects.filter(pk=n.consultation_id).update(
            name="Changed Name"
        )
        # Make it due again immediately.
        ConsultationNotification.objects.filter(pk=n.pk).update(
            next_attempt_at=None
        )
        provider2 = FakeProvider()
        stats = self.run_dispatch(provider=provider2)
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.REVIEW)
        self.assertEqual(n.last_error_code, "payload_changed")
        self.assertEqual(provider2.calls, [])

    def test_same_payload_retries_with_same_key_and_body(self):
        n = make_notification()
        provider = FakeProvider(behavior=provider_error(503))
        self.run_dispatch(provider=provider)
        ConsultationNotification.objects.filter(pk=n.pk).update(
            next_attempt_at=None
        )
        provider2 = FakeProvider()
        self.run_dispatch(provider=provider2)
        self.assertEqual(len(provider2.calls), 1)
        self.assertEqual(
            provider2.calls[0]["idempotency_key"],
            provider.calls[0]["idempotency_key"],
        )
        self.assertEqual(provider2.calls[0]["text"], provider.calls[0]["text"])


class StaleLeaseTests(DispatchBase):
    def test_expired_lease_reclaimed_and_sent(self):
        n = make_notification()
        ConsultationNotification.objects.filter(pk=n.pk).update(
            status=NotificationStatus.PROCESSING,
            lease_expires_at=timezone.now() - timedelta(seconds=1),
            last_attempted_at=timezone.now() - timedelta(seconds=LEASE_SECONDS + 1),
        )
        provider = FakeProvider()
        stats = self.run_dispatch(provider=provider)
        self.assertEqual(stats.sent, 1)
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.SENT)

    def test_active_lease_not_reclaimed(self):
        n = make_notification()
        ConsultationNotification.objects.filter(pk=n.pk).update(
            status=NotificationStatus.PROCESSING,
            lease_expires_at=timezone.now() + timedelta(seconds=60),
        )
        provider = FakeProvider()
        stats = self.run_dispatch(provider=provider)
        self.assertEqual(stats.claimed, 0)
        self.assertEqual(provider.calls, [])

    def test_processing_null_lease_recovered(self):
        # Anomalous state (only reachable via manual DB edits): a
        # processing row with no lease can never be an in-flight send,
        # so it must be reclaimable rather than wedged forever.
        n = make_notification()
        ConsultationNotification.objects.filter(pk=n.pk).update(
            status=NotificationStatus.PROCESSING,
            lease_expires_at=None,
        )
        provider = FakeProvider()
        stats = self.run_dispatch(provider=provider)
        self.assertEqual(stats.sent, 1)
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.SENT)


class NotDeliveredTests(DispatchBase):
    def test_not_delivered_result_never_marks_sent(self):
        # Defensive: if the send path ever returns delivered=False
        # (e.g. delivery disabled mid-run), the row must go back to
        # pending — never SENT without a confirmed provider accept.
        n = make_notification()
        with mock.patch(
            "apps.content.dispatch.notif.send_studio_alert",
            return_value=notif.DeliveryResult(
                delivered=False, reason="disabled"
            ),
        ):
            stats = self.run_dispatch(provider=FakeProvider())
        self.assertEqual(stats.sent, 0)
        self.assertEqual(stats.retried, 1)
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.PENDING)
        self.assertEqual(n.last_error_code, "not_delivered")
        self.assertIsNone(n.sent_at)


class LeaseGuardTests(DispatchBase):
    def test_outcome_discarded_if_lease_lost(self):
        # Simulate a second dispatcher reclaiming between our claim and
        # outcome write by expiring our lease mid-flight.
        n = make_notification()
        provider = FakeProvider()
        real_send = provider.send

        def steal_lease(**kwargs):
            result = real_send(**kwargs)
            ConsultationNotification.objects.filter(
                pk=n.pk
            ).update(lease_expires_at=timezone.now() - timedelta(seconds=1))
            return result

        provider.send = steal_lease
        stats = self.run_dispatch(provider=provider)
        # Our sent-outcome write is guarded by the lease → discarded.
        self.assertEqual(stats.lost_claim, 1)
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.PROCESSING)


class ConcurrencyClaimTests(TransactionTestCase):
    """Two overlapping dispatchers must never double-send a row.

    Meaningful only on PostgreSQL, where ``skip_locked`` provides real
    row-level concurrency. On SQLite, writers serialize and post-claim
    reads can hit "database table is locked" — those surface as
    retryable outcomes, not lock errors, so the invariant can't be
    exercised honestly there. Skipped on non-PostgreSQL backends.
    """

    def setUp(self):
        from django.core.cache import cache

        cache.clear()

    @unittest.skipUnless(
        connection.vendor == "postgresql",
        "requires PostgreSQL row-level locking (skip_locked)",
    )
    def test_overlapping_dispatchers_send_each_row_once(self):
        import threading

        for _ in range(6):
            make_notification()

        sends = []
        lock = threading.Lock()

        class CountingProvider:
            def send(self, **kwargs):
                with lock:
                    sends.append(kwargs["idempotency_key"])
                return send_ok()

        cfg = {**ENABLED, "RESEND_TIMEOUT_SECONDS": "10.0"}
        errors = []

        def worker():
            import time

            from django.db import OperationalError, connections

            try:
                for attempt in range(3):
                    try:
                        with override_settings(**cfg):
                            dispatch_due_notifications(
                                batch_size=10, provider=CountingProvider()
                            )
                        break
                    except OperationalError:
                        if attempt == 2:
                            raise
                        time.sleep(0.05 * (attempt + 1))
            except Exception as exc:  # noqa: BLE001
                errors.append(exc)
            finally:
                # Thread-local connections otherwise keep the test
                # database alive and break teardown.
                connections.close_all()

        def run_round():
            threads = [threading.Thread(target=worker) for _ in range(2)]
            for t in threads:
                t.start()
            for t in threads:
                t.join(timeout=60)

        # A transient retryable failure is legitimate dispatcher
        # behaviour, so allow a few rounds (clearing backoff between
        # them) — the invariant under test is "never double-send".
        for _ in range(3):
            run_round()
            pending = ConsultationNotification.objects.filter(
                status=NotificationStatus.PENDING
            )
            if not pending.exists():
                break
            pending.update(next_attempt_at=None)

        self.assertFalse(errors, errors)
        self.assertEqual(len(sends), len(set(sends)))
        codes = list(
            ConsultationNotification.objects.exclude(
                status=NotificationStatus.SENT
            ).values_list("status", "last_error_code")
        )
        self.assertEqual(
            ConsultationNotification.objects.filter(
                status=NotificationStatus.SENT
            ).count(),
            6,
            f"unsent rows: {codes}",
        )


class CommandTests(DispatchBase):
    def test_command_dry_run_and_disabled(self):
        from django.core.management import call_command

        make_notification()
        with override_settings(CONSULTATION_EMAIL_ENABLED=False):
            call_command("send_pending_notifications")
        n = ConsultationNotification.objects.get()
        self.assertEqual(n.attempt_count, 0)
