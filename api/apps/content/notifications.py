"""Studio notification email delivery via Resend.

Stage N2 provides the provider adapter and message builder ONLY — nothing
here is wired into the consultation POST path or a dispatcher yet. A later
stage calls :func:`send_studio_alert` for due outbox rows.

Design rules:
- Fail closed: disabled flag or missing config means "do not send", never
  a guessed default.
- No PII in exceptions or logs — error types carry HTTP status and the
  provider's error *name* only, never bodies, keys or enquiry content.
- Idempotency: the outbox row's primary key produces a deterministic
  ``Idempotency-Key`` (``studio-alert/<uuid>``). Resend retains keys for
  ~24h; the database outbox remains the authoritative dedupe mechanism.
"""

from __future__ import annotations

import json
import logging
import socket
import urllib.error
import urllib.request
from dataclasses import dataclass
from typing import Optional

from django.conf import settings

logger = logging.getLogger(__name__)

RESEND_ENDPOINT = "https://api.resend.com/emails"
DEFAULT_TIMEOUT_SECONDS = 10.0


# --- typed errors (never carry secrets or PII) -----------------------------


class EmailNotificationError(Exception):
    """Base class for studio-notification delivery failures."""


class EmailConfigError(EmailNotificationError):
    """Required configuration is missing while delivery is enabled."""


class EmailDisabledError(EmailNotificationError):
    """Delivery is switched off — callers should treat as a no-op."""


class EmailProviderError(EmailNotificationError):
    """Resend returned an HTTP error. ``status`` is the HTTP status."""

    def __init__(self, status: int, provider_error: str = ""):
        self.status = status
        self.provider_error = provider_error
        super().__init__(f"Resend API error (HTTP {status})")


class EmailRateLimitError(EmailProviderError):
    """HTTP 429 — retryable after backoff."""


class EmailConcurrentIdempotentError(EmailProviderError):
    """HTTP 409 ``concurrent_idempotent_requests`` — Resend is still
    processing an earlier request with the same idempotency key.
    Retryable: the same key + identical payload will dedupe correctly."""


class EmailInvalidIdempotentError(EmailProviderError):
    """HTTP 409 ``invalid_idempotent_request`` — the key was reused with
    a DIFFERENT payload. Non-retryable: indicates a bug upstream (our
    payload is deterministic per outbox row, so this should never
    happen) and requires investigation, not blind retry."""


class EmailMalformedResponseError(EmailNotificationError):
    """HTTP 2xx but the body was not a usable success payload (invalid
    JSON, non-object JSON, or missing/invalid ``id``).

    Ambiguous: the email MAY have been accepted. Retryable with the same
    idempotency key and identical payload — Resend dedupes within its
    retention window and the outbox remains authoritative."""


class EmailTimeoutError(EmailNotificationError):
    """The request timed out — the send may or may not have happened."""


class EmailNetworkError(EmailNotificationError):
    """Connection-level failure (URLError/OSError). Ambiguous: urllib
    cannot positively prove the request was never transmitted — the
    failure may have occurred after Resend accepted it. Treated as an
    ambiguous delivery by the dispatcher."""


# --- configuration ----------------------------------------------------------


@dataclass(frozen=True)
class EmailConfig:
    api_key: str
    from_email: str
    notify_to: tuple[str, ...]
    timeout_seconds: float = DEFAULT_TIMEOUT_SECONDS


def studio_alert_config() -> Optional[EmailConfig]:
    """Return the email config, or None when delivery is disabled.

    Fails closed: ``CONSULTATION_EMAIL_ENABLED=false`` (the default)
    disables delivery entirely; when enabled, every required variable
    must be present or :class:`EmailConfigError` is raised naming only
    the missing variable names — never values.
    """
    if not getattr(settings, "CONSULTATION_EMAIL_ENABLED", False):
        return None

    required = {
        "RESEND_API_KEY": getattr(settings, "RESEND_API_KEY", ""),
        "RESEND_FROM_EMAIL": getattr(settings, "RESEND_FROM_EMAIL", ""),
        "CONSULTATION_NOTIFY_TO": getattr(settings, "CONSULTATION_NOTIFY_TO", ""),
    }
    missing = [name for name, value in required.items() if not value]
    if missing:
        raise EmailConfigError(
            "Consultation email is enabled but missing configuration: "
            + ", ".join(sorted(missing))
        )

    recipients = tuple(
        addr.strip()
        for addr in required["CONSULTATION_NOTIFY_TO"].split(",")
        if addr.strip()
    )
    if not recipients:
        raise EmailConfigError(
            "CONSULTATION_NOTIFY_TO is set but contains no addresses"
        )

    timeout_seconds = _parse_timeout(
        getattr(settings, "RESEND_TIMEOUT_SECONDS", str(DEFAULT_TIMEOUT_SECONDS))
    )

    return EmailConfig(
        api_key=required["RESEND_API_KEY"],
        from_email=required["RESEND_FROM_EMAIL"],
        notify_to=recipients,
        timeout_seconds=timeout_seconds,
    )


MIN_TIMEOUT_SECONDS = 1.0
MAX_TIMEOUT_SECONDS = 60.0


def _parse_timeout(raw) -> float:
    """Validate RESEND_TIMEOUT_SECONDS: numeric, finite, 1–60 seconds.

    Raises EmailConfigError naming the variable — never its value.
    """
    try:
        value = float(raw)
    except (TypeError, ValueError):
        raise EmailConfigError(
            "RESEND_TIMEOUT_SECONDS must be a number between "
            f"{MIN_TIMEOUT_SECONDS:g} and {MAX_TIMEOUT_SECONDS:g} seconds"
        ) from None
    if not (MIN_TIMEOUT_SECONDS <= value <= MAX_TIMEOUT_SECONDS):
        raise EmailConfigError(
            "RESEND_TIMEOUT_SECONDS must be between "
            f"{MIN_TIMEOUT_SECONDS:g} and {MAX_TIMEOUT_SECONDS:g} seconds"
        )
    return value


# --- provider ---------------------------------------------------------------


@dataclass(frozen=True)
class SendResult:
    provider_email_id: str
    status: int


class ResendProvider:
    """Synchronous Resend adapter over ``urllib.request`` (stdlib — no new
    dependency). One instance per (api_key, sender) pair; safe to reuse."""

    def __init__(
        self,
        api_key: str,
        from_email: str,
        *,
        endpoint: str = RESEND_ENDPOINT,
        timeout: float = DEFAULT_TIMEOUT_SECONDS,
        opener=None,
    ):
        self._api_key = api_key
        self._from_email = from_email
        self._endpoint = endpoint
        self._timeout = timeout
        # Injectable for tests; defaults to urllib.request.urlopen.
        self._open = opener or urllib.request.urlopen

    def send(
        self,
        *,
        to: list[str],
        subject: str,
        text: str,
        reply_to: Optional[str] = None,
        idempotency_key: Optional[str] = None,
    ) -> SendResult:
        payload: dict = {
            "from": self._from_email,
            "to": to,
            "subject": subject,
            "text": text,
        }
        if reply_to:
            payload["reply_to"] = reply_to

        headers = {
            "Authorization": f"Bearer {self._api_key}",
            "Content-Type": "application/json",
        }
        if idempotency_key:
            headers["Idempotency-Key"] = idempotency_key

        request = urllib.request.Request(
            self._endpoint,
            data=json.dumps(payload).encode("utf-8"),
            headers=headers,
            method="POST",
        )

        try:
            with self._open(request, timeout=self._timeout) as response:
                raw_body = response.read()
                status = response.status
        except urllib.error.HTTPError as exc:
            provider_error = ""
            try:
                err_body = json.loads(exc.read().decode("utf-8"))
                # Only the machine-readable name — never the message,
                # which can echo request fields.
                provider_error = str(err_body.get("name", ""))[:100]
            except Exception:
                pass
            if exc.code == 429:
                raise EmailRateLimitError(exc.code, provider_error) from None
            if exc.code == 409:
                if provider_error == "concurrent_idempotent_requests":
                    raise EmailConcurrentIdempotentError(
                        exc.code, provider_error
                    ) from None
                if provider_error == "invalid_idempotent_request":
                    raise EmailInvalidIdempotentError(
                        exc.code, provider_error
                    ) from None
            raise EmailProviderError(exc.code, provider_error) from None
        except (socket.timeout, TimeoutError) as exc:
            raise EmailTimeoutError() from exc
        except urllib.error.URLError as exc:
            if isinstance(exc.reason, (socket.timeout, TimeoutError)):
                raise EmailTimeoutError() from exc
            raise EmailNetworkError() from exc
        except OSError as exc:
            raise EmailNetworkError() from exc

        # Ambiguous-success handling: a 2xx with an unusable body means
        # the provider MAY have accepted the email. Never leak the body;
        # classify as retryable so the dispatcher can resend with the
        # same idempotency key and identical payload.
        try:
            body = json.loads(raw_body.decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            raise EmailMalformedResponseError() from None
        if not isinstance(body, dict):
            raise EmailMalformedResponseError()
        provider_email_id = body.get("id")
        if not isinstance(provider_email_id, str) or not provider_email_id:
            raise EmailMalformedResponseError()
        return SendResult(provider_email_id=provider_email_id, status=status)


# --- message construction ---------------------------------------------------


def _label(choices, value: str) -> str:
    try:
        return dict(choices).get(value, value)
    except Exception:
        return value


MAX_SUBJECT_LENGTH = 200


def _subject_safe_name(name: str) -> str:
    """Strip CR/LF and collapse whitespace for header-safe subject use.

    Returns a new string — the consultation record is never modified.
    """
    cleaned = " ".join(str(name).split())
    if len(cleaned) > MAX_SUBJECT_LENGTH:
        cleaned = cleaned[: MAX_SUBJECT_LENGTH - 1].rstrip() + "…"
    return cleaned or "there"


def build_studio_alert(consultation, notification_id: str):
    """Build (subject, text_body, reply_to) for a studio alert.

    Includes only what the studio needs to respond. ``reply_to`` is the
    visitor's email only when a syntactically valid one was supplied.
    """
    from .models import ConsultationProjectType, ConsultationStage

    subject = (
        "New consultation enquiry — "
        f"{_subject_safe_name(consultation.name)} "
        f"({_label(ConsultationProjectType.choices, consultation.project_type)})"
    )

    lines = [
        "A new consultation request was submitted on the website.",
        "",
        f"Reference:      {notification_id}",
        f"Name:           {consultation.name}",
        f"Phone:          {consultation.phone}",
    ]
    if consultation.email:
        lines.append(f"Email:          {consultation.email}")
    lines += [
        f"Project type:   {_label(ConsultationProjectType.choices, consultation.project_type)}",
        f"Location:       {consultation.project_location or '—'}",
        f"Area:           {consultation.project_area or '—'}",
        f"Stage:          {_label(ConsultationStage.choices, consultation.project_stage) or '—'}",
        f"Locale:         {consultation.locale or '—'}",
        f"Source:         {consultation.source or '—'}",
        f"Submitted:      {consultation.created_at:%Y-%m-%d %H:%M %Z}",
        "",
        "Message:",
        consultation.message or "(no message provided)",
        "",
        "—",
        "Kalakaar Design Studios — automated studio notification",
    ]
    body = "\n".join(lines)

    reply_to = consultation.email or None
    if reply_to and "@" not in reply_to:
        reply_to = None
    return subject, body, reply_to


# --- orchestrator -----------------------------------------------------------


@dataclass(frozen=True)
class DeliveryResult:
    delivered: bool
    reason: str = ""
    provider_email_id: str = ""


def send_studio_alert(notification, provider=None) -> DeliveryResult:
    """Deliver one studio-alert outbox row via Resend.

    - Disabled config → ``DeliveryResult(delivered=False, reason="disabled")``
      without touching the network.
    - Missing config while enabled → :class:`EmailConfigError`.
    - Provider/transport errors propagate as the typed exceptions above;
      the caller (future dispatcher) owns status transitions and must
      never let them affect the already-committed enquiry.
    - ``provider`` is injectable for tests; defaults to a configured
      :class:`ResendProvider`.
    """
    config = studio_alert_config()
    if config is None:
        return DeliveryResult(delivered=False, reason="disabled")

    if provider is None:
        provider = ResendProvider(
            config.api_key,
            config.from_email,
            timeout=config.timeout_seconds,
        )

    consultation = notification.consultation
    subject, body, reply_to = build_studio_alert(
        consultation, str(notification.pk)
    )
    result = provider.send(
        to=list(config.notify_to),
        subject=subject,
        text=body,
        reply_to=reply_to,
        idempotency_key=f"studio-alert/{notification.pk}",
    )
    logger.info(
        "studio alert sent notification=%s provider_id=%s",
        notification.pk,
        result.provider_email_id,
    )
    return DeliveryResult(
        delivered=True,
        provider_email_id=result.provider_email_id,
    )
