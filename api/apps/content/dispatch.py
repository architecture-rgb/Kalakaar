"""Transactional outbox dispatcher for consultation notifications.

Claims due ``ConsultationNotification`` rows with PostgreSQL
``select_for_update(skip_locked=True)``, commits the claim (status →
processing + lease), THEN calls the provider outside any transaction.
Outcome transitions are written per-row afterwards, guarded by the lease
timestamp so a stale-reclaimed row can never be overwritten by a
dispatcher that lost the race.

Lease design: ``lease_expires_at`` is set to now + ``LEASE_SECONDS``
(120 s) **per notification at the moment it is claimed** — claims are
just-in-time (one row per short transaction), so a row's lease always
covers its own provider call (max 60 s timeout + margin) regardless of
how long earlier rows in the batch took. A ``processing`` row whose
lease has expired (or is NULL — anomalous, only reachable via manual
edits) means the dispatcher crashed; it becomes due for recovery
through the same claim path.

Retry policy (see docs/CONSULTATION-NOTIFICATION-STAGE-N3-REPORT.md):
exponential backoff, bounded attempts, max notification age, terminal
``failed`` for definitive errors, ``review`` for ambiguity that outlives
the ~20 h conservative window (below Resend's ~24 h idempotency
retention) or payload drift.
"""

from __future__ import annotations

import hashlib
import json
import logging
from dataclasses import dataclass, field
from datetime import timedelta
from typing import Optional

from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from . import notifications as notif
from .models import (
    ConsultationNotification,
    NotificationStatus,
    NotificationType,
)

logger = logging.getLogger(__name__)

LEASE_SECONDS = 120
MAX_ATTEMPTS = 8
# Conservative retry deadline for ambiguous deliveries — below Resend's
# ~24 h idempotency retention so a retried key still dedupes.
RETRY_WINDOW = timedelta(hours=20)
# Hard stop for any notification regardless of error class.
MAX_AGE = timedelta(hours=23)
MAX_BACKOFF_SECONDS = 3600
ERROR_TEXT_LIMIT = 200


@dataclass
class DispatchStats:
    disabled: bool = False
    dry_run: bool = False
    due: int = 0
    claimed: int = 0
    sent: int = 0
    retried: int = 0
    failed: int = 0
    review: int = 0
    lost_claim: int = 0
    details: list = field(default_factory=list)


def _backoff_seconds(attempt_count: int) -> int:
    return min(30 * (2 ** max(0, attempt_count - 1)), MAX_BACKOFF_SECONDS)


def _payload_fingerprint(notification, config) -> str:
    """SHA-256 over everything that goes into the Resend request.

    Deterministic per (outbox row, config): any change to the enquiry
    data or recipient config after the first attempt changes the
    fingerprint and stops automatic delivery for review.
    """
    subject, body, reply_to = notif.build_studio_alert(
        notification.consultation, str(notification.pk)
    )
    material = {
        "to": list(config.notify_to),
        "from": config.from_email,
        "subject": subject,
        "text": body,
        "reply_to": reply_to,
        "idempotency_key": f"studio-alert/{notification.pk}",
    }
    return hashlib.sha256(
        json.dumps(material, sort_keys=True).encode("utf-8")
    ).hexdigest()


def _due_or_stale(now):
    return (
        Q(status=NotificationStatus.PENDING)
        & (Q(next_attempt_at__isnull=True) | Q(next_attempt_at__lte=now))
    ) | (
        # processing + NULL lease is anomalous (claim always sets a
        # lease; outcome clears lease and status together), so it can
        # only come from manual DB edits — treat as recoverable rather
        # than letting the row wedge forever.
        Q(status=NotificationStatus.PROCESSING)
        & (Q(lease_expires_at__isnull=True) | Q(lease_expires_at__lt=now))
    )


def _count_due(now) -> int:
    return (
        ConsultationNotification.objects.filter(
            notification_type=NotificationType.STUDIO_ALERT
        )
        .filter(_due_or_stale(now))
        .count()
    )


def claim_next(config, now=None):
    """Claim the single oldest due row.

    Returns ``(kind, pk, lease_until, review_code)`` where ``kind`` is
    ``"claimed"``, ``"review"`` (flagged inside the same transaction —
    payload drift or expired ambiguity window; ``review_code`` carries
    the machine-readable reason) or ``"empty"``.

    Just-in-time claiming: each row is claimed in its own short
    transaction immediately before its provider call, so its lease
    (``now + LEASE_SECONDS``) always covers that call — a slow earlier
    notification can never eat into a later row's lease. ``skip_locked``
    makes overlapping dispatchers safe on PostgreSQL; on SQLite it is a
    no-op (documented limitation — SQLite serializes writers anyway).

    Ambiguity rules applied at claim time:
    - A stale ``processing`` row (expired or NULL lease) means a prior
      dispatcher may have completed the provider call but crashed
      before writing its outcome → ``had_ambiguous_attempt`` is set.
    - ANY row with ``had_ambiguous_attempt`` (or a stale processing
      row) whose first attempt is older than ``RETRY_WINDOW`` goes to
      ``review``/``ambiguous_expired`` WITHOUT a provider call — the
      idempotency key may already have expired at Resend.
    """
    now = now or timezone.now()
    lease_until = now + timedelta(seconds=LEASE_SECONDS)
    with transaction.atomic():
        row = (
            ConsultationNotification.objects.select_for_update(
                skip_locked=True
            )
            .filter(notification_type=NotificationType.STUDIO_ALERT)
            .filter(_due_or_stale(now))
            .order_by("created_at")
            .first()
        )
        if row is None:
            return "empty", None, None, ""

        stale_processing = row.status == NotificationStatus.PROCESSING
        # first_attempted_at is the anchor for the ~24 h idempotency
        # window; created_at is the conservative fallback for legacy
        # rows that never recorded an attempt timestamp.
        window_start = row.first_attempted_at or row.created_at
        effectively_ambiguous = row.had_ambiguous_attempt or stale_processing
        if effectively_ambiguous and (now - window_start) > RETRY_WINDOW:
            # Past the conservative window: the key may have expired at
            # Resend, so another send could duplicate a possibly
            # accepted email. No provider call — manual review only.
            row.status = NotificationStatus.REVIEW
            row.last_error_code = "ambiguous_expired"
            row.terminal_reason = "ambiguous_expired"
            row.had_ambiguous_attempt = True
            row.lease_expires_at = None
            row.next_attempt_at = None
            row.save(
                update_fields=[
                    "status",
                    "last_error_code",
                    "terminal_reason",
                    "had_ambiguous_attempt",
                    "lease_expires_at",
                    "next_attempt_at",
                    "updated_at",
                ]
            )
            return "review", row.pk, None, "ambiguous_expired"

        expected = _payload_fingerprint(row, config)
        if row.payload_fingerprint and row.payload_fingerprint != expected:
            # Enquiry data or recipients changed after sending began —
            # stop automatic delivery; a human must decide whether a
            # new key/payload is appropriate.
            row.status = NotificationStatus.REVIEW
            row.last_error_code = "payload_changed"
            row.terminal_reason = "payload_changed"
            row.lease_expires_at = None
            row.save(
                update_fields=[
                    "status",
                    "last_error_code",
                    "terminal_reason",
                    "lease_expires_at",
                    "updated_at",
                ]
            )
            return "review", row.pk, None, "payload_changed"
        row.payload_fingerprint = expected
        row.status = NotificationStatus.PROCESSING
        row.lease_expires_at = lease_until
        row.last_attempted_at = now
        # First provider request timestamp — set once, never overwritten
        # (stale-lease reclaims keep the ORIGINAL first attempt time so
        # the idempotency window is measured correctly).
        if row.attempt_count == 0:
            row.first_attempted_at = now
        row.attempt_count += 1
        # A reclaimed stale-processing row had an unaccounted in-flight
        # attempt — record the ambiguity permanently.
        if stale_processing:
            row.had_ambiguous_attempt = True
        row.save(
            update_fields=[
                "payload_fingerprint",
                "status",
                "lease_expires_at",
                "last_attempted_at",
                "first_attempted_at",
                "attempt_count",
                "had_ambiguous_attempt",
                "updated_at",
            ]
        )
        return "claimed", row.pk, lease_until, ""


def _classify(exc) -> tuple[str, bool, bool]:
    """Map a provider exception to (error_code, retryable, ambiguous).

    Ambiguous = the provider MAY have accepted the email (timeout,
    malformed 2xx, in-flight idempotent request). Definitive failures
    (validation 4xx, invalid idempotent reuse, config) are not ambiguous.
    """
    if isinstance(exc, notif.EmailRateLimitError):
        return "rate_limited", True, False
    if isinstance(exc, notif.EmailConcurrentIdempotentError):
        return "concurrent_idempotent", True, True
    if isinstance(exc, notif.EmailInvalidIdempotentError):
        return "invalid_idempotent", False, False
    if isinstance(exc, notif.EmailMalformedResponseError):
        return "malformed_response", True, True
    if isinstance(exc, notif.EmailTimeoutError):
        return "timeout", True, True
    if isinstance(exc, notif.EmailNetworkError):
        # urllib cannot prove the request never reached Resend —
        # treat as ambiguous so the conservative retry window applies.
        return "network_error", True, True
    if isinstance(exc, notif.EmailConfigError):
        return "config_error", False, False
    if isinstance(exc, notif.EmailProviderError):
        if exc.status >= 500:
            return "provider_5xx", True, False
        return "provider_4xx", False, False
    return "unexpected_error", True, True


def _record_outcome(
    notification_id,
    lease_until,
    *,
    status: str,
    error_code: str = "",
    error_text: str = "",
    next_attempt_at=None,
    sent_at=None,
    provider_email_id: str = "",
    terminal_reason: str = "",
    mark_ambiguous: bool = False,
    now=None,
) -> bool:
    """Write the post-send outcome, guarded by our lease.

    Returns False when the lease no longer matches — another dispatcher
    reclaimed the row; our result is discarded rather than clobbering
    the new owner's state. ``provider_email_id`` is only written when
    non-empty (a confirmed provider accept) — failed/ambiguous outcomes
    never overwrite a previously recorded ID.
    """
    fields = {
        "status": status,
        "lease_expires_at": None,
        "last_error_code": error_code[:50],
        "last_error": error_text[:ERROR_TEXT_LIMIT],
        "next_attempt_at": next_attempt_at,
        "sent_at": sent_at,
        "terminal_reason": terminal_reason[:50],
        "updated_at": now,
    }
    if provider_email_id:
        fields["provider_email_id"] = provider_email_id[:64]
    if mark_ambiguous:
        # Sticky: once any attempt is ambiguous the flag is never
        # cleared by later definitive outcomes.
        fields["had_ambiguous_attempt"] = True
    updated = (
        ConsultationNotification.objects.filter(
            pk=notification_id,
            status=NotificationStatus.PROCESSING,
            lease_expires_at=lease_until,
        )
        .update(**fields)
    )
    return updated == 1


def _outcome_for_failure(row, exc, now) -> dict:
    """Decide terminal/retry/review outcome for a failed send."""
    code, retryable, ambiguous = _classify(exc)
    # MAX_AGE bounds total notification lifetime (created_at);
    # RETRY_WINDOW bounds idempotency-key safety and is measured from
    # the FIRST provider request (first_attempted_at), falling back to
    # created_at for rows that predate the field.
    age = now - row.created_at
    window_age = now - (row.first_attempted_at or row.created_at)

    if not retryable:
        return {"status": NotificationStatus.FAILED, "error_code": code}
    if row.attempt_count >= MAX_ATTEMPTS:
        return {"status": NotificationStatus.FAILED, "error_code": "max_attempts"}
    if age > MAX_AGE:
        return {"status": NotificationStatus.FAILED, "error_code": "max_age"}
    if ambiguous and window_age > RETRY_WINDOW:
        return {"status": NotificationStatus.REVIEW, "error_code": "ambiguous_expired"}
    return {
        "status": NotificationStatus.PENDING,
        "error_code": code,
        "next_attempt_at": now + timedelta(seconds=_backoff_seconds(row.attempt_count)),
    }


def dispatch_due_notifications(
    *,
    batch_size: int = 25,
    provider=None,
    dry_run: bool = False,
    now=None,
) -> DispatchStats:
    """Claim and process one batch of due studio-alert notifications.

    ``provider`` is injectable for tests; ``dry_run`` counts due work
    without claiming or sending. Disabled delivery performs no claims,
    no attempt increments and no network calls.
    """
    now = now or timezone.now()
    stats = DispatchStats(dry_run=dry_run)

    try:
        config = notif.studio_alert_config()
    except notif.EmailConfigError:
        # Enabled but misconfigured — fail the whole run rather than
        # claiming rows that cannot be delivered.
        raise
    if config is None:
        stats.disabled = True
        return stats

    stats.due = _count_due(now)
    if dry_run:
        return stats

    if provider is None:
        provider = notif.ResendProvider(
            config.api_key,
            config.from_email,
            timeout=config.timeout_seconds,
        )

    # Just-in-time claiming: each row is claimed immediately before its
    # provider call, so its lease covers that call and no earlier row's
    # duration can push it toward premature reclaim.
    while stats.claimed < batch_size:
        kind, pk, lease_until, review_code = claim_next(config)
        if kind == "empty":
            break
        if kind == "review":
            stats.review += 1
            stats.details.append(
                {"id": str(pk), "outcome": "review", "code": review_code}
            )
            continue
        stats.claimed += 1
        row = ConsultationNotification.objects.get(pk=pk)
        try:
            result = notif.send_studio_alert(row, provider=provider)
        except Exception as exc:  # noqa: BLE001 - classified below
            finished_at = timezone.now()
            outcome = _outcome_for_failure(row, exc, finished_at)
            _, _, ambiguous = _classify(exc)
            # Typed provider errors carry sanitized text; anything else
            # could embed arbitrary data, so persist the class name only.
            if isinstance(exc, notif.EmailNotificationError):
                error_text = f"{type(exc).__name__}: {exc}"
            else:
                error_text = type(exc).__name__
            terminal = outcome["status"] in (
                NotificationStatus.FAILED,
                NotificationStatus.REVIEW,
            )
            won = _record_outcome(
                pk,
                lease_until,
                status=outcome["status"],
                error_code=outcome.get("error_code", _classify(exc)[0]),
                error_text=error_text,
                next_attempt_at=outcome.get("next_attempt_at"),
                terminal_reason=outcome.get("error_code", "") if terminal else "",
                mark_ambiguous=ambiguous,
                now=finished_at,
            )
            if not won:
                stats.lost_claim += 1
                continue
            stats.details.append({"id": str(pk), "outcome": outcome["status"],
                                  "code": outcome.get("error_code", "")})
            if outcome["status"] == NotificationStatus.PENDING:
                stats.retried += 1
            elif outcome["status"] == NotificationStatus.REVIEW:
                stats.review += 1
            else:
                stats.failed += 1
            continue

        finished_at = timezone.now()
        if not result.delivered:
            # Defensive: a non-delivered result (e.g. delivery disabled
            # mid-run) must never mark the row sent — return it to
            # pending with backoff like a retryable failure.
            won = _record_outcome(
                pk,
                lease_until,
                status=NotificationStatus.PENDING,
                error_code="not_delivered",
                error_text="delivery not confirmed",
                next_attempt_at=finished_at
                + timedelta(seconds=_backoff_seconds(row.attempt_count)),
                now=finished_at,
            )
            if not won:
                stats.lost_claim += 1
                continue
            stats.retried += 1
            stats.details.append(
                {"id": str(pk), "outcome": "pending", "code": "not_delivered"}
            )
            continue

        won = _record_outcome(
            pk,
            lease_until,
            status=NotificationStatus.SENT,
            sent_at=finished_at,
            provider_email_id=result.provider_email_id,
            now=finished_at,
        )
        if not won:
            stats.lost_claim += 1
            continue
        stats.sent += 1
        stats.details.append({"id": str(pk), "outcome": "sent"})

    logger.info(
        "notification dispatch: due=%d claimed=%d sent=%d retried=%d "
        "failed=%d review=%d lost=%d",
        stats.due, stats.claimed, stats.sent, stats.retried,
        stats.failed, stats.review, stats.lost_claim,
    )
    return stats
