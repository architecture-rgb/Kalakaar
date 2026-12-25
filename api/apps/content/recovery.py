"""Audited manual recovery for consultation notifications (Stage N4.3).

All business rules live here — Django Admin views are thin wrappers.
Every operation runs in one ``transaction.atomic()`` that:

1. Locks the parent ``ConsultationRequest`` row first.
2. Locks and re-validates the notification AFTER locking (TOCTOU-safe).
3. Recalculates the cross-generation recovery limit after locking.
4. Commits the state change and its ``NotificationRequeueAudit`` row
   together — an audit failure can never leave an unaudited transition.

Eligibility is evaluated twice: once for form preview (cheap, may be
stale) and once authoritatively inside the transaction after locking.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Optional

from django.db import transaction
from django.utils import timezone

from .dispatch import MAX_AGE, MAX_ATTEMPTS
from .models import (
    ConsultationNotification,
    ConsultationRequest,
    NotificationRequeueAudit,
    NotificationStatus,
    RequeueAction,
    VerificationOutcome,
)

# Total audited recovery actions (requeue + supersede) allowed per
# (consultation, notification_type) across ALL generations. mark_accepted
# is deliberately excluded — it records an already-happened provider
# acceptance rather than initiating a new send.
MANUAL_RECOVERY_LIMIT = 5

# Maximum notifications processed per bulk recovery submission.
BULK_ACTION_LIMIT = 25

# last_error_code values that represent provider/config validation
# failures requiring an explicit root-cause-fixed confirmation.
ROOT_CAUSE_CODES = {"provider_4xx", "config_error"}

# last_error_code values that must never be ordinarily requeued.
ENGINEERING_CODES = {"invalid_idempotent"}

# terminal_reason values marking exhaustion of the AUTOMATIC retry
# ceiling. A manual requeue of such a row authorizes one additional
# provider attempt beyond that ceiling and requires explicit operator
# acknowledgement (recorded on the audit row).
RETRY_CEILING_REASONS = {"max_attempts", "max_age"}


def beyond_retry_ceiling(row: ConsultationNotification) -> bool:
    """True when another provider attempt would exceed the automatic
    retry ceiling — by recorded terminal reason, by attempt count, or
    by notification age. Fail-closed: any signal counts."""
    if row.terminal_reason in RETRY_CEILING_REASONS:
        return True
    if row.attempt_count >= MAX_ATTEMPTS:
        return True
    if row.created_at and timezone.now() - row.created_at > MAX_AGE:
        return True
    return False


@dataclass
class RecoveryResult:
    """Outcome of one recovery attempt on one notification."""

    notification_id: str
    ok: bool
    action: str
    reason: str = ""
    new_status: str = ""
    audit_id: Optional[str] = None


@dataclass
class RecoveryReport:
    results: list = field(default_factory=list)

    @property
    def succeeded(self):
        return [r for r in self.results if r.ok]

    @property
    def skipped(self):
        return [r for r in self.results if not r.ok]


def _recovery_action_count(consultation, notification_type: str) -> int:
    """Audited requeue+supersede actions across ALL generations."""
    return NotificationRequeueAudit.objects.filter(
        notification__consultation=consultation,
        notification__notification_type=notification_type,
        action__in=[RequeueAction.REQUEUE, RequeueAction.SUPERSEDE],
    ).count()


def _locked_notification(notification_id):
    """Lock parent consultation first, then the notification row."""
    notif = (
        ConsultationNotification.objects.select_related("consultation")
        .get(pk=notification_id)
    )
    # Parent lock serializes concurrent recovery actions on the same
    # enquiry; notification lock serializes against the dispatcher.
    consultation = ConsultationRequest.objects.select_for_update().get(
        pk=notif.consultation_id
    )
    locked = ConsultationNotification.objects.select_for_update().get(
        pk=notification_id
    )
    return consultation, locked


def evaluate_requeue_eligibility(
    row: ConsultationNotification,
    *,
    root_cause_fixed: bool = False,
    acknowledge_beyond_retry_ceiling: bool = False,
) -> Optional[str]:
    """Return None if requeue is allowed, else a skip reason.

    Preview-time check only — the authoritative check re-runs inside
    the transaction after locking.
    """
    if row.status not in (NotificationStatus.FAILED, NotificationStatus.REVIEW):
        return f"status is {row.status}, not failed/review"
    if row.provider_email_id:
        return "provider already accepted (provider_email_id present)"
    if row.last_error_code == "payload_changed":
        return "payload_changed requires the supersede path, not requeue"
    if row.last_error_code in ENGINEERING_CODES:
        return "invalid_idempotent requires engineering investigation"
    # Ambiguity is NOT rejected here — it is resolved by the
    # verification outcome in _check_verification (confirmed_not_accepted
    # permits recovery; accepted/inconclusive block it).
    if row.last_error_code in ROOT_CAUSE_CODES and not root_cause_fixed:
        return "root cause must be confirmed fixed before requeue"
    if (
        beyond_retry_ceiling(row)
        and not acknowledge_beyond_retry_ceiling
    ):
        return (
            "attempt would exceed the automatic retry ceiling "
            "(max_attempts/max_age) — explicit acknowledgement required"
        )
    return None


def evaluate_supersede_eligibility(
    row: ConsultationNotification,
) -> Optional[str]:
    """Supersede is ONLY for review/payload_changed rows."""
    if row.status != NotificationStatus.REVIEW:
        return f"status is {row.status}, supersede requires review"
    if row.last_error_code != "payload_changed":
        return "supersede is only for payload_changed notifications"
    if row.provider_email_id:
        return "provider already accepted (provider_email_id present)"
    # had_ambiguous_attempt is resolved by _check_verification, not here.
    return None


def _check_verification(
    row: ConsultationNotification, verification_outcome: str
) -> Optional[str]:
    """Verification rules shared by requeue and supersede.

    An "accepted" outcome ALWAYS blocks recovery — if the provider
    accepted the message, re-sending under any key risks a duplicate,
    so the only correct path is mark_accepted. This holds even for
    rows whose ambiguity flag is unset (fail closed).
    """
    if verification_outcome == VerificationOutcome.ACCEPTED:
        return "provider accepted — use mark_accepted, not recovery"
    if not row.had_ambiguous_attempt:
        return None
    if verification_outcome == VerificationOutcome.CONFIRMED_NOT_ACCEPTED:
        return None
    return "ambiguous history requires confirmed_not_accepted verification"


def requeue_notification(
    notification_id,
    *,
    actor,
    operator_reason: str,
    verification_outcome: str = "",
    verification_evidence: str = "",
    root_cause_fixed: bool = False,
    acknowledge_beyond_retry_ceiling: bool = False,
) -> RecoveryResult:
    """Return a failed/review notification to pending, audited.

    Preserves attempt_count, first_attempted_at, had_ambiguous_attempt,
    provider_email_id, payload_fingerprint and the idempotency key —
    the next dispatch retries the SAME payload under the SAME key.
    """
    rid = str(notification_id)
    if not operator_reason or not operator_reason.strip():
        return RecoveryResult(rid, False, RequeueAction.REQUEUE,
                              "operator reason is required")
    try:
        with transaction.atomic():
            consultation, row = _locked_notification(notification_id)
            reason = evaluate_requeue_eligibility(
                row,
                root_cause_fixed=root_cause_fixed,
                acknowledge_beyond_retry_ceiling=(
                    acknowledge_beyond_retry_ceiling
                ),
            )
            if reason is None:
                reason = _check_verification(row, verification_outcome)
            if reason is None and row.had_ambiguous_attempt and not (
                verification_evidence or ""
            ).strip():
                reason = "verification evidence reference is required"
            if reason is None:
                count = _recovery_action_count(
                    consultation, row.notification_type
                )
                if count >= MANUAL_RECOVERY_LIMIT:
                    reason = (
                        f"recovery limit reached ({MANUAL_RECOVERY_LIMIT} "
                        "audited actions for this enquiry/type)"
                    )
            if reason is not None:
                return RecoveryResult(rid, False, RequeueAction.REQUEUE,
                                      reason)

            previous_status = row.status
            previous_code = row.last_error_code
            row.status = NotificationStatus.PENDING
            row.next_attempt_at = timezone.now()
            row.lease_expires_at = None
            row.manual_requeue_count += 1
            row.save(
                update_fields=[
                    "status",
                    "next_attempt_at",
                    "lease_expires_at",
                    "manual_requeue_count",
                    "updated_at",
                ]
            )
            audit = NotificationRequeueAudit.objects.create(
                notification=row,
                actor=actor,
                action=RequeueAction.REQUEUE,
                previous_status=previous_status,
                new_status=row.status,
                previous_error_code=previous_code,
                terminal_reason_snapshot=row.terminal_reason,
                operator_reason=operator_reason.strip()[:2000],
                verification_outcome=verification_outcome,
                verification_evidence=verification_evidence.strip()[:200],
                retry_ceiling_acknowledged=(
                    acknowledge_beyond_retry_ceiling
                    and beyond_retry_ceiling(row)
                ),
                generation_at_action=row.generation,
            )
            return RecoveryResult(
                rid, True, RequeueAction.REQUEUE,
                new_status=row.status, audit_id=str(audit.pk),
            )
    except ConsultationNotification.DoesNotExist:
        return RecoveryResult(rid, False, RequeueAction.REQUEUE,
                              "notification not found")


def supersede_notification(
    notification_id,
    *,
    actor,
    operator_reason: str,
    verification_outcome: str = "",
    verification_evidence: str = "",
) -> RecoveryResult:
    """Retire a payload_changed review row and create generation+1.

    The replacement gets a NEW primary key → NEW Resend idempotency key
    → fresh payload fingerprint and counters. The predecessor keeps its
    full history; only status and relationship metadata change.
    """
    rid = str(notification_id)
    if not operator_reason or not operator_reason.strip():
        return RecoveryResult(rid, False, RequeueAction.SUPERSEDE,
                              "operator reason is required")
    try:
        with transaction.atomic():
            consultation, row = _locked_notification(notification_id)
            reason = evaluate_supersede_eligibility(row)
            if reason is None:
                reason = _check_verification(row, verification_outcome)
            if reason is None and row.had_ambiguous_attempt and not (
                verification_evidence or ""
            ).strip():
                reason = "verification evidence reference is required"
            if reason is None:
                count = _recovery_action_count(
                    consultation, row.notification_type
                )
                if count >= MANUAL_RECOVERY_LIMIT:
                    reason = (
                        f"recovery limit reached ({MANUAL_RECOVERY_LIMIT} "
                        "audited actions for this enquiry/type)"
                    )
            if reason is not None:
                return RecoveryResult(rid, False, RequeueAction.SUPERSEDE,
                                      reason)

            previous_status = row.status
            previous_code = row.last_error_code
            predecessor_id = row.pk
            predecessor_hex = row.pk.hex
            generation = row.generation
            row.status = NotificationStatus.SUPERSEDED
            row.save(update_fields=["status", "updated_at"])

            # Partial unique index permits this only because the
            # predecessor is superseded earlier in THIS transaction.
            new_row = ConsultationNotification.objects.create(
                consultation=consultation,
                notification_type=row.notification_type,
                status=NotificationStatus.PENDING,
                next_attempt_at=timezone.now(),
                generation=generation + 1,
                supersedes_id=predecessor_id,
                superseded_notification_id=predecessor_hex,
            )
            audit = NotificationRequeueAudit.objects.create(
                notification=new_row,
                actor=actor,
                action=RequeueAction.SUPERSEDE,
                previous_status=previous_status,
                new_status=new_row.status,
                previous_error_code=previous_code,
                terminal_reason_snapshot=row.terminal_reason,
                operator_reason=operator_reason.strip()[:2000],
                verification_outcome=verification_outcome,
                verification_evidence=verification_evidence.strip()[:200],
                generation_at_action=new_row.generation,
            )
            return RecoveryResult(
                rid, True, RequeueAction.SUPERSEDE,
                new_status=new_row.status, audit_id=str(audit.pk),
            )
    except ConsultationNotification.DoesNotExist:
        return RecoveryResult(rid, False, RequeueAction.SUPERSEDE,
                              "notification not found")


def mark_accepted(
    notification_id,
    *,
    actor,
    operator_reason: str,
    provider_email_id: str = "",
    verification_evidence: str = "",
) -> RecoveryResult:
    """Record provider API acceptance verified externally.

    Sets status=sent — API acceptance, NOT confirmed inbox delivery.
    Does NOT count against MANUAL_RECOVERY_LIMIT.
    """
    rid = str(notification_id)
    if not operator_reason or not operator_reason.strip():
        return RecoveryResult(rid, False, RequeueAction.MARK_ACCEPTED,
                              "operator reason is required")
    if not verification_evidence or not verification_evidence.strip():
        return RecoveryResult(
            rid, False, RequeueAction.MARK_ACCEPTED,
            "evidence reference is required (e.g. Resend email ID)",
        )
    try:
        with transaction.atomic():
            consultation, row = _locked_notification(notification_id)
            if row.status not in (
                NotificationStatus.FAILED,
                NotificationStatus.REVIEW,
            ):
                return RecoveryResult(
                    rid, False, RequeueAction.MARK_ACCEPTED,
                    f"status is {row.status} — mark_accepted applies to "
                    "failed/review rows only",
                )
            previous_status = row.status
            previous_code = row.last_error_code
            row.status = NotificationStatus.SENT
            row.sent_at = timezone.now()
            update = ["status", "sent_at", "updated_at"]
            if provider_email_id and provider_email_id.strip():
                row.provider_email_id = provider_email_id.strip()[:64]
                update.append("provider_email_id")
            row.save(update_fields=update)
            audit = NotificationRequeueAudit.objects.create(
                notification=row,
                actor=actor,
                action=RequeueAction.MARK_ACCEPTED,
                previous_status=previous_status,
                new_status=row.status,
                previous_error_code=previous_code,
                terminal_reason_snapshot=row.terminal_reason,
                operator_reason=operator_reason.strip()[:2000],
                verification_outcome=VerificationOutcome.ACCEPTED,
                verification_evidence=verification_evidence.strip()[:200],
                generation_at_action=row.generation,
            )
            return RecoveryResult(
                rid, True, RequeueAction.MARK_ACCEPTED,
                new_status=row.status, audit_id=str(audit.pk),
            )
    except ConsultationNotification.DoesNotExist:
        return RecoveryResult(rid, False, RequeueAction.MARK_ACCEPTED,
                              "notification not found")


def run_recovery_batch(
    action: str,
    notification_ids,
    *,
    actor,
    operator_reason: str,
    verification_outcome: str = "",
    verification_evidence: str = "",
    root_cause_fixed: bool = False,
    acknowledge_beyond_retry_ceiling: bool = False,
    provider_email_id: str = "",
) -> RecoveryReport:
    """Apply one recovery action to each id independently (max 25).

    Every row gets its own transaction via the service functions —
    one failure never rolls back siblings, and every outcome (success
    or skip reason) is reported.
    """
    report = RecoveryReport()
    fn = {
        RequeueAction.REQUEUE: requeue_notification,
        RequeueAction.SUPERSEDE: supersede_notification,
        RequeueAction.MARK_ACCEPTED: mark_accepted,
    }[action]
    kwargs = {
        "actor": actor,
        "operator_reason": operator_reason,
        "verification_outcome": verification_outcome,
        "verification_evidence": verification_evidence,
    }
    if action == RequeueAction.REQUEUE:
        kwargs["root_cause_fixed"] = root_cause_fixed
        kwargs["acknowledge_beyond_retry_ceiling"] = (
            acknowledge_beyond_retry_ceiling
        )
    if action == RequeueAction.MARK_ACCEPTED:
        kwargs["provider_email_id"] = provider_email_id
    for nid in list(notification_ids)[:BULK_ACTION_LIMIT]:
        try:
            report.results.append(fn(nid, **kwargs))
        except Exception as exc:
            # A row-level failure (e.g. audit write error) must never
            # silently pass nor abort siblings — the row's transaction
            # already rolled back; report the failure explicitly.
            report.results.append(
                RecoveryResult(
                    str(getattr(nid, "pk", nid)),
                    False,
                    action,
                    f"error: {type(exc).__name__}",
                )
            )
    return report
