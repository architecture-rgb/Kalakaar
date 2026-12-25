"""Stage N4.3 — audited notification recovery tests.

All recovery goes through apps.content.recovery (the same service the
admin views call). Admin tests use the Django test client with
staff users holding explicit permissions.
"""

import threading
import unittest
from unittest import mock

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Permission
from django.db import connection
from django.test import Client, TestCase, TransactionTestCase
from django.urls import reverse

from . import recovery
from .models import (
    ConsultationNotification,
    ConsultationRequest,
    NotificationRequeueAudit,
    NotificationStatus,
    RequeueAction,
    VerificationOutcome,
)
from .dispatch import MAX_ATTEMPTS
from .recovery import (
    MANUAL_RECOVERY_LIMIT,
    beyond_retry_ceiling,
    mark_accepted,
    requeue_notification,
    run_recovery_batch,
    supersede_notification,
)
from .test_email import make_notification

User = get_user_model()

REASON = "Provider outage confirmed resolved; safe to retry."
EVIDENCE = "resend-dashboard://emails/re_abc123"


def set_status(row, **fields):
    for k, v in fields.items():
        setattr(row, k, v)
    row.save()
    return row


def failed_notification(**kw):
    n = make_notification()
    set_status(
        n,
        status=kw.pop("status", NotificationStatus.FAILED),
        last_error_code=kw.pop("last_error_code", "rate_limited"),
        **kw,
    )
    return n


def review_payload_changed(**kw):
    fields = {
        "status": NotificationStatus.REVIEW,
        "last_error_code": "payload_changed",
        "terminal_reason": "payload_changed",
    }
    fields.update(kw)
    return failed_notification(**fields)


class RecoveryServiceTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="operator", password="x", is_staff=True
        )

    # -- requeue ---------------------------------------------------------

    def test_requeue_failed_returns_to_pending_and_audits(self):
        n = failed_notification(attempt_count=3)
        n.first_attempted_at = n.created_at
        n.payload_fingerprint = "abc123"
        n.save()
        fp = n.payload_fingerprint
        pk = n.pk

        res = requeue_notification(
            pk, actor=self.user, operator_reason=REASON
        )
        self.assertTrue(res.ok, res.reason)
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.PENDING)
        self.assertIsNotNone(n.next_attempt_at)
        self.assertIsNone(n.lease_expires_at)
        self.assertEqual(n.manual_requeue_count, 1)
        # preserved history
        self.assertEqual(n.attempt_count, 3)
        self.assertEqual(n.payload_fingerprint, fp)
        self.assertEqual(n.pk, pk)  # same idempotency key
        self.assertEqual(n.last_error_code, "rate_limited")
        # audit
        audit = NotificationRequeueAudit.objects.get()
        self.assertEqual(audit.action, RequeueAction.REQUEUE)
        self.assertEqual(audit.previous_status, NotificationStatus.FAILED)
        self.assertEqual(audit.new_status, NotificationStatus.PENDING)
        self.assertEqual(audit.actor, self.user)
        self.assertEqual(audit.operator_reason, REASON)
        self.assertEqual(audit.generation_at_action, 1)

    def test_requeue_requires_operator_reason(self):
        n = failed_notification()
        for bad in ("", "   "):
            res = requeue_notification(
                n.pk, actor=self.user, operator_reason=bad
            )
            self.assertFalse(res.ok)
            self.assertIn("reason", res.reason)
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.FAILED)
        self.assertEqual(NotificationRequeueAudit.objects.count(), 0)

    def test_requeue_rejects_ineligible_statuses(self):
        for st in (
            NotificationStatus.PENDING,
            NotificationStatus.PROCESSING,
            NotificationStatus.SENT,
            NotificationStatus.SUPERSEDED,
        ):
            n = failed_notification(status=st)
            res = requeue_notification(
                n.pk, actor=self.user, operator_reason=REASON
            )
            self.assertFalse(res.ok, st)
            self.assertIn("not failed/review", res.reason)

    def test_requeue_never_sent_or_provider_id(self):
        n = failed_notification(provider_email_id="re_keep")
        res = requeue_notification(
            n.pk, actor=self.user, operator_reason=REASON
        )
        self.assertFalse(res.ok)
        self.assertIn("provider", res.reason)

    def test_requeue_blocks_payload_changed_and_invalid_idempotent(self):
        for code in ("payload_changed", "invalid_idempotent"):
            n = failed_notification(
                status=NotificationStatus.REVIEW, last_error_code=code
            )
            res = requeue_notification(
                n.pk, actor=self.user, operator_reason=REASON
            )
            self.assertFalse(res.ok, code)

    def test_requeue_root_cause_codes_require_confirmation(self):
        for code in ("provider_4xx", "config_error"):
            n = failed_notification(last_error_code=code)
            res = requeue_notification(
                n.pk, actor=self.user, operator_reason=REASON
            )
            self.assertFalse(res.ok, code)
            self.assertIn("root cause", res.reason)
            res = requeue_notification(
                n.pk,
                actor=self.user,
                operator_reason=REASON,
                root_cause_fixed=True,
            )
            self.assertTrue(res.ok, f"{code}: {res.reason}")

    def test_requeue_ambiguous_requires_confirmed_not_accepted(self):
        n = failed_notification(had_ambiguous_attempt=True)
        # no outcome / inconclusive / accepted all block
        for outcome in ("", VerificationOutcome.INCONCLUSIVE,
                        VerificationOutcome.ACCEPTED):
            res = requeue_notification(
                n.pk,
                actor=self.user,
                operator_reason=REASON,
                verification_outcome=outcome,
                verification_evidence=EVIDENCE,
            )
            self.assertFalse(res.ok, outcome)
        # confirmed_not_accepted + evidence succeeds
        res = requeue_notification(
            n.pk,
            actor=self.user,
            operator_reason=REASON,
            verification_outcome=VerificationOutcome.CONFIRMED_NOT_ACCEPTED,
            verification_evidence=EVIDENCE,
        )
        self.assertTrue(res.ok, res.reason)
        n.refresh_from_db()
        self.assertTrue(n.had_ambiguous_attempt)  # sticky, preserved

    def test_requeue_ambiguous_requires_evidence(self):
        n = failed_notification(had_ambiguous_attempt=True)
        res = requeue_notification(
            n.pk,
            actor=self.user,
            operator_reason=REASON,
            verification_outcome=VerificationOutcome.CONFIRMED_NOT_ACCEPTED,
        )
        self.assertFalse(res.ok)
        self.assertIn("evidence", res.reason)

    def test_requeue_accepted_outcome_blocks_even_without_ambiguity(self):
        n = failed_notification(had_ambiguous_attempt=False)
        res = requeue_notification(
            n.pk,
            actor=self.user,
            operator_reason=REASON,
            verification_outcome=VerificationOutcome.ACCEPTED,
        )
        self.assertFalse(res.ok)
        self.assertIn("mark_accepted", res.reason)

    # -- retry-ceiling acknowledgement ------------------------------------

    def test_requeue_beyond_ceiling_requires_acknowledgement(self):
        for reason in ("max_attempts", "max_age"):
            n = failed_notification(
                terminal_reason=reason, attempt_count=MAX_ATTEMPTS
            )
            self.assertTrue(beyond_retry_ceiling(n))
            res = requeue_notification(
                n.pk, actor=self.user, operator_reason=REASON
            )
            self.assertFalse(res.ok, reason)
            self.assertIn("ceiling", res.reason)
            # with acknowledgement → succeeds; attempt_count NEVER reset
            res = requeue_notification(
                n.pk,
                actor=self.user,
                operator_reason=REASON,
                acknowledge_beyond_retry_ceiling=True,
            )
            self.assertTrue(res.ok, f"{reason}: {res.reason}")
            n.refresh_from_db()
            self.assertEqual(n.status, NotificationStatus.PENDING)
            self.assertEqual(n.attempt_count, MAX_ATTEMPTS)
            audit = NotificationRequeueAudit.objects.latest("acted_at")
            self.assertTrue(audit.retry_ceiling_acknowledged)
            self.assertEqual(audit.terminal_reason_snapshot, reason)

    def test_requeue_ceiling_detected_by_attempt_count_alone(self):
        """Fail closed: even without a terminal_reason (e.g. legacy or
        review rows), attempt_count >= MAX_ATTEMPTS demands ack."""
        n = failed_notification(
            status=NotificationStatus.REVIEW,
            last_error_code="rate_limited",
            attempt_count=MAX_ATTEMPTS,
        )
        self.assertTrue(beyond_retry_ceiling(n))
        res = requeue_notification(
            n.pk, actor=self.user, operator_reason=REASON
        )
        self.assertFalse(res.ok)
        self.assertIn("ceiling", res.reason)

    def test_ceiling_ack_not_recorded_when_not_needed(self):
        n = failed_notification()  # attempt_count=0, fresh row
        self.assertFalse(beyond_retry_ceiling(n))
        res = requeue_notification(
            n.pk,
            actor=self.user,
            operator_reason=REASON,
            acknowledge_beyond_retry_ceiling=True,
        )
        self.assertTrue(res.ok, res.reason)
        audit = NotificationRequeueAudit.objects.get()
        self.assertFalse(audit.retry_ceiling_acknowledged)

    # -- supersede ---------------------------------------------------------

    def test_supersede_creates_next_generation(self):
        old = review_payload_changed()
        old_pk, old_hex = old.pk, old.pk.hex
        res = supersede_notification(
            old_pk, actor=self.user, operator_reason=REASON
        )
        self.assertTrue(res.ok, res.reason)
        old.refresh_from_db()
        self.assertEqual(old.status, NotificationStatus.SUPERSEDED)
        new = ConsultationNotification.objects.get(
            consultation=old.consultation,
            status=NotificationStatus.PENDING,
        )
        self.assertEqual(new.generation, 2)
        self.assertNotEqual(new.pk, old_pk)
        self.assertEqual(new.supersedes_id, old_pk)
        self.assertEqual(new.superseded_notification_id, old_hex)
        self.assertEqual(new.attempt_count, 0)
        self.assertFalse(new.had_ambiguous_attempt)
        self.assertIsNone(new.first_attempted_at)
        self.assertIsNotNone(new.next_attempt_at)
        # audit attached to the new generation row
        audit = NotificationRequeueAudit.objects.get()
        self.assertEqual(audit.action, RequeueAction.SUPERSEDE)
        self.assertEqual(audit.notification_id, new.pk)
        self.assertEqual(audit.previous_status, NotificationStatus.REVIEW)
        self.assertEqual(audit.generation_at_action, 2)

    def test_supersede_audit_links_both_generations(self):
        """Regression: the audit row identifies the REPLACEMENT via its
        notification FK; the PREDECESSOR is reachable through the
        replacement's supersedes FK plus the immutable hex snapshot,
        and remains identifiable even though its own status is now
        'superseded'."""
        old = review_payload_changed()
        old_pk, old_hex = old.pk, old.pk.hex
        res = supersede_notification(
            old_pk, actor=self.user, operator_reason=REASON
        )
        self.assertTrue(res.ok, res.reason)
        old.refresh_from_db()
        new = ConsultationNotification.objects.get(
            consultation=old.consultation, generation=2
        )
        audit = NotificationRequeueAudit.objects.get()
        # audit → replacement; statuses describe the transition
        self.assertEqual(audit.notification_id, new.pk)
        self.assertEqual(audit.previous_status, NotificationStatus.REVIEW)
        self.assertEqual(audit.new_status, NotificationStatus.PENDING)
        self.assertEqual(audit.terminal_reason_snapshot, "payload_changed")
        self.assertEqual(audit.generation_at_action, 2)
        # replacement → predecessor via FK and immutable snapshot
        self.assertEqual(new.supersedes_id, old_pk)
        self.assertEqual(new.superseded_notification_id, old_hex)
        # predecessor retired; audit reachable from the new generation
        self.assertEqual(old.status, NotificationStatus.SUPERSEDED)
        self.assertIn(audit, list(new.requeue_audits.all()))
        # and the supersede audit counts toward the shared limit
        self.assertEqual(
            recovery._recovery_action_count(
                old.consultation, old.notification_type
            ),
            1,
        )

    def test_supersede_only_for_payload_changed_review(self):
        # failed (even with same code path) → blocked
        n = failed_notification(
            status=NotificationStatus.FAILED, last_error_code="payload_changed"
        )
        res = supersede_notification(
            n.pk, actor=self.user, operator_reason=REASON
        )
        self.assertFalse(res.ok)
        # review with different code → blocked
        n2 = failed_notification(
            status=NotificationStatus.REVIEW, last_error_code="rate_limited"
        )
        res = supersede_notification(
            n2.pk, actor=self.user, operator_reason=REASON
        )
        self.assertFalse(res.ok)

    def test_supersede_blocked_states(self):
        for st in (NotificationStatus.SENT, NotificationStatus.PENDING,
                   NotificationStatus.PROCESSING):
            n = review_payload_changed(status=st)
            res = supersede_notification(
                n.pk, actor=self.user, operator_reason=REASON
            )
            self.assertFalse(res.ok, st)
        n = review_payload_changed(provider_email_id="re_x")
        res = supersede_notification(
            n.pk, actor=self.user, operator_reason=REASON
        )
        self.assertFalse(res.ok)

    def test_supersede_ambiguous_requires_confirmed_not_accepted(self):
        n = review_payload_changed(had_ambiguous_attempt=True)
        res = supersede_notification(
            n.pk, actor=self.user, operator_reason=REASON
        )
        self.assertFalse(res.ok)
        res = supersede_notification(
            n.pk,
            actor=self.user,
            operator_reason=REASON,
            verification_outcome=VerificationOutcome.INCONCLUSIVE,
            verification_evidence=EVIDENCE,
        )
        self.assertFalse(res.ok)
        res = supersede_notification(
            n.pk,
            actor=self.user,
            operator_reason=REASON,
            verification_outcome=VerificationOutcome.ACCEPTED,
            verification_evidence=EVIDENCE,
        )
        self.assertFalse(res.ok)
        res = supersede_notification(
            n.pk,
            actor=self.user,
            operator_reason=REASON,
            verification_outcome=VerificationOutcome.CONFIRMED_NOT_ACCEPTED,
            verification_evidence=EVIDENCE,
        )
        self.assertTrue(res.ok, res.reason)

    # -- mark_accepted -----------------------------------------------------

    def test_mark_accepted_sets_sent_and_provider_id(self):
        n = failed_notification(had_ambiguous_attempt=True)
        res = mark_accepted(
            n.pk,
            actor=self.user,
            operator_reason=REASON,
            provider_email_id="re_verified_1",
            verification_evidence=EVIDENCE,
        )
        self.assertTrue(res.ok, res.reason)
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.SENT)
        self.assertIsNotNone(n.sent_at)
        self.assertEqual(n.provider_email_id, "re_verified_1")
        audit = NotificationRequeueAudit.objects.get()
        self.assertEqual(audit.action, RequeueAction.MARK_ACCEPTED)
        self.assertEqual(
            audit.verification_outcome, VerificationOutcome.ACCEPTED
        )

    def test_mark_accepted_requires_reason_and_evidence(self):
        n = failed_notification()
        res = mark_accepted(
            n.pk, actor=self.user, operator_reason="",
            verification_evidence=EVIDENCE,
        )
        self.assertFalse(res.ok)
        res = mark_accepted(
            n.pk, actor=self.user, operator_reason=REASON,
        )
        self.assertFalse(res.ok)
        self.assertIn("evidence", res.reason)

    def test_mark_accepted_blocked_for_pending_processing_superseded(self):
        for st in (NotificationStatus.PENDING, NotificationStatus.PROCESSING,
                   NotificationStatus.SUPERSEDED):
            n = failed_notification(status=st)
            res = mark_accepted(
                n.pk, actor=self.user, operator_reason=REASON,
                verification_evidence=EVIDENCE,
            )
            self.assertFalse(res.ok, st)

    def test_mark_accepted_not_counted_in_limit(self):
        n = failed_notification()
        # Seed the cross-generation limit with audit rows on THIS
        # consultation/type (the limit counts requeue+supersede only).
        for _ in range(MANUAL_RECOVERY_LIMIT):
            NotificationRequeueAudit.objects.create(
                notification=n,
                actor=self.user,
                action=RequeueAction.REQUEUE,
                previous_status=NotificationStatus.FAILED,
                new_status=NotificationStatus.PENDING,
                operator_reason="seeded",
                generation_at_action=1,
            )
        # Requeue is now blocked by the limit even though the row is
        # otherwise eligible (status=failed).
        res = requeue_notification(
            n.pk, actor=self.user, operator_reason=REASON
        )
        self.assertFalse(res.ok)
        self.assertIn("recovery limit", res.reason)
        # mark_accepted is NOT counted against the limit — still allowed.
        res = mark_accepted(
            n.pk,
            actor=self.user,
            operator_reason=REASON,
            verification_evidence=EVIDENCE,
        )
        self.assertTrue(res.ok, res.reason)
        self.assertEqual(
            recovery._recovery_action_count(
                n.consultation, n.notification_type
            ),
            MANUAL_RECOVERY_LIMIT,
        )

    # -- limit -------------------------------------------------------------

    def test_recovery_limit_five_across_generations(self):
        n = review_payload_changed()
        consultation = n.consultation
        ntype = n.notification_type
        for i in range(MANUAL_RECOVERY_LIMIT):
            cur = ConsultationNotification.objects.get(
                consultation=consultation,
                notification_type=ntype,
                status=NotificationStatus.REVIEW,
            )
            res = supersede_notification(
                cur.pk, actor=self.user, operator_reason=REASON
            )
            self.assertTrue(res.ok, f"iter {i}: {res.reason}")
            if i < MANUAL_RECOVERY_LIMIT - 1:
                # drive the new pending generation back to
                # review/payload_changed for the next supersede
                new = ConsultationNotification.objects.get(
                    consultation=consultation,
                    notification_type=ntype,
                    status=NotificationStatus.PENDING,
                )
                set_status(
                    new,
                    status=NotificationStatus.REVIEW,
                    last_error_code="payload_changed",
                    terminal_reason="payload_changed",
                )
        # limit now reached — drive the newest generation to
        # review/payload_changed, then the next supersede is blocked
        cur = ConsultationNotification.objects.get(
            consultation=consultation,
            notification_type=ntype,
            status=NotificationStatus.PENDING,
        )
        set_status(
            cur,
            status=NotificationStatus.REVIEW,
            last_error_code="payload_changed",
            terminal_reason="payload_changed",
        )
        res = supersede_notification(
            cur.pk, actor=self.user, operator_reason=REASON
        )
        self.assertFalse(res.ok)
        self.assertIn("recovery limit", res.reason)

    # -- atomicity / TOCTOU -----------------------------------------------

    def test_state_and_audit_commit_together(self):
        n = failed_notification()
        with mock.patch(
            "apps.content.recovery.NotificationRequeueAudit"
        ) as Audit:
            Audit.objects.filter.return_value.count.return_value = 0
            Audit.objects.create.side_effect = RuntimeError("audit down")
            with self.assertRaises(RuntimeError):
                requeue_notification(
                    n.pk, actor=self.user, operator_reason=REASON
                )
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.FAILED)
        self.assertEqual(n.manual_requeue_count, 0)
        self.assertEqual(NotificationRequeueAudit.objects.count(), 0)

    def test_second_call_revalidates_after_first_commits(self):
        """TOCTOU: eligibility is re-evaluated under lock, so a row that
        changed since selection time is skipped, not double-processed."""
        n = failed_notification()
        first = requeue_notification(
            n.pk, actor=self.user, operator_reason=REASON
        )
        self.assertTrue(first.ok)
        second = requeue_notification(
            n.pk, actor=self.user, operator_reason=REASON
        )
        self.assertFalse(second.ok)
        self.assertIn("pending", second.reason)
        self.assertEqual(NotificationRequeueAudit.objects.count(), 1)

    def test_missing_notification_fails_closed(self):
        import uuid

        res = requeue_notification(
            uuid.uuid4(), actor=self.user, operator_reason=REASON
        )
        self.assertFalse(res.ok)
        self.assertIn("not found", res.reason)


@unittest.skipUnless(
    connection.vendor == "postgresql",
    "row-lock concurrency requires PostgreSQL",
)
class ConcurrentRecoveryTests(TransactionTestCase):
    """Two simultaneous recovery attempts on the same row: the parent
    consultation lock + notification lock serialize them; exactly one
    wins and the loser re-validates to a skip."""

    def setUp(self):
        self.user = User.objects.create_user(username="op2", password="x")

    def test_concurrent_requeue_single_winner(self):
        n = failed_notification()
        results = []

        def attempt():
            try:
                results.append(
                    requeue_notification(
                        n.pk, actor=self.user, operator_reason=REASON
                    )
                )
            finally:
                # Each thread owns a DB connection — close it so the
                # test database can be dropped at teardown.
                connection.close()

        t1 = threading.Thread(target=attempt)
        t2 = threading.Thread(target=attempt)
        t1.start(); t2.start(); t1.join(); t2.join()
        oks = [r for r in results if r.ok]
        self.assertEqual(len(oks), 1)
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.PENDING)
        self.assertEqual(NotificationRequeueAudit.objects.count(), 1)


class RecoveryBatchTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="op3", password="x")

    def test_mixed_bulk_reports_successes_and_skips(self):
        good = failed_notification()
        bad_sent = failed_notification(status=NotificationStatus.SENT)
        bad_payload = failed_notification(
            status=NotificationStatus.REVIEW, last_error_code="payload_changed"
        )
        report = run_recovery_batch(
            RequeueAction.REQUEUE,
            [good.pk, bad_sent.pk, bad_payload.pk],
            actor=self.user,
            operator_reason=REASON,
        )
        self.assertEqual(len(report.results), 3)
        self.assertEqual(len(report.succeeded), 1)
        self.assertEqual(len(report.skipped), 2)
        reasons = {r.notification_id: r.reason for r in report.skipped}
        self.assertIn(str(bad_sent.pk), reasons)
        self.assertIn(str(bad_payload.pk), reasons)

    def test_batch_capped_at_25(self):
        ids = [mock.Mock(pk=i) for i in range(30)]
        calls = []

        def fake(nid, **kw):
            calls.append(nid)
            return recovery.RecoveryResult(str(nid), True, "requeue")

        with mock.patch(
            "apps.content.recovery.requeue_notification", side_effect=fake
        ):
            report = run_recovery_batch(
                RequeueAction.REQUEUE,
                ids,
                actor=self.user,
                operator_reason=REASON,
            )
        self.assertEqual(len(calls), 25)
        self.assertEqual(len(report.results), 25)


class AdminPermissionTests(TestCase):
    """Admin views: separate permissions, read-only changelists."""

    def setUp(self):
        self.client = Client()
        self.n = failed_notification()
        self.view_user = User.objects.create_user(
            "viewer", password="x", is_staff=True
        )
        self.view_user.user_permissions.add(
            Permission.objects.get(
                codename="view_consultationnotification"
            )
        )
        self.requeue_user = User.objects.create_user(
            "req", password="x", is_staff=True
        )
        self.requeue_user.user_permissions.add(
            Permission.objects.get(
                codename="view_consultationnotification"
            ),
            Permission.objects.get(
                codename="can_requeue_notification"
            ),
        )

    def _perm(self, codename):
        return Permission.objects.get(codename=codename)

    def test_view_only_user_denied_all_recovery_views(self):
        self.client.force_login(self.view_user)
        for name in ("requeue", "supersede", "mark_accepted"):
            url = reverse(
                f"admin:content_consultationnotification_{name}"
            )
            resp = self.client.get(url)
            self.assertEqual(resp.status_code, 403, name)

    def test_requeue_perm_only_allows_requeue_view(self):
        self.client.force_login(self.requeue_user)
        ok = self.client.get(
            reverse("admin:content_consultationnotification_requeue")
        )
        self.assertEqual(ok.status_code, 200)
        for name in ("supersede", "mark_accepted"):
            resp = self.client.get(
                reverse(f"admin:content_consultationnotification_{name}")
            )
            self.assertEqual(resp.status_code, 403, name)

    def test_admin_post_requires_reason_and_processes(self):
        self.client.force_login(self.requeue_user)
        url = reverse("admin:content_consultationnotification_requeue")
        # missing reason → form error, no state change
        resp = self.client.post(
            url,
            {
                "notification_ids": [str(self.n.pk)],
                "operator_reason": "",
            },
        )
        self.assertEqual(resp.status_code, 200)
        self.n.refresh_from_db()
        self.assertEqual(self.n.status, NotificationStatus.FAILED)
        # valid → redirect + state change + audit
        resp = self.client.post(
            url,
            {
                "notification_ids": [str(self.n.pk)],
                "operator_reason": REASON,
            },
        )
        self.assertEqual(resp.status_code, 302)
        self.n.refresh_from_db()
        self.assertEqual(self.n.status, NotificationStatus.PENDING)
        self.assertEqual(NotificationRequeueAudit.objects.count(), 1)

    def test_admin_requeue_beyond_ceiling_needs_ack_checkbox(self):
        n = failed_notification(
            terminal_reason="max_attempts", attempt_count=MAX_ATTEMPTS
        )
        self.client.force_login(self.requeue_user)
        url = reverse("admin:content_consultationnotification_requeue")
        # without acknowledgement → form error, no state change
        resp = self.client.post(
            url,
            {
                "notification_ids": [str(n.pk)],
                "operator_reason": REASON,
            },
        )
        self.assertEqual(resp.status_code, 200)
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.FAILED)
        # with acknowledgement → processed and audited
        resp = self.client.post(
            url,
            {
                "notification_ids": [str(n.pk)],
                "operator_reason": REASON,
                "acknowledge_beyond_retry_ceiling": "on",
            },
        )
        self.assertEqual(resp.status_code, 302)
        n.refresh_from_db()
        self.assertEqual(n.status, NotificationStatus.PENDING)
        self.assertEqual(n.attempt_count, MAX_ATTEMPTS)
        audit = NotificationRequeueAudit.objects.get()
        self.assertTrue(audit.retry_ceiling_acknowledged)

    def test_notification_admin_read_only(self):
        self.client.force_login(self.requeue_user)
        # changelist reachable
        resp = self.client.get(
            reverse("admin:content_consultationnotification_changelist")
        )
        self.assertEqual(resp.status_code, 200)
        # add view denied
        resp = self.client.get(
            reverse("admin:content_consultationnotification_add")
        )
        self.assertEqual(resp.status_code, 403)

    def test_audit_admin_read_only(self):
        requeue_notification(
            self.n.pk, actor=self.requeue_user, operator_reason=REASON
        )
        self.client.force_login(self.requeue_user)
        resp = self.client.get(
            reverse("admin:content_notificationrequeueaudit_changelist")
        )
        # user lacks view perm on audit → redirect to login or 403
        self.assertIn(resp.status_code, (302, 403))
        # grant view perm and confirm add is still denied
        self.requeue_user.user_permissions.add(
            self._perm("view_notificationrequeueaudit")
        )
        resp = self.client.get(
            reverse("admin:content_notificationrequeueaudit_changelist")
        )
        self.assertEqual(resp.status_code, 200)
        resp = self.client.get(
            reverse("admin:content_notificationrequeueaudit_add")
        )
        self.assertEqual(resp.status_code, 403)
