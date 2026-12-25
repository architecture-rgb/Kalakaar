# Stage N2.1 — Resend Provider Integration for Consultation Notifications

Date: 2026-12-25 · Branch: `feature/resend-studio-email-n2` · Base: `origin/main` @ `fefe0ec` (includes merged N1 outbox)

## Scope

Provider adapter + studio-alert message builder for the N1 transactional
outbox. **Nothing sends yet** — no dispatcher, no cron, no wiring into the
consultation POST path, delivery disabled by default.

## Provider design

`api/apps/content/notifications.py`:

- **`ResendProvider`** — synchronous adapter over `urllib.request`
  (stdlib; no new dependency, no SDK). POSTs to
  `https://api.resend.com/emails` with `Authorization: Bearer`,
  `Content-Type: application/json`, optional `Idempotency-Key`, and a
  finite timeout (`RESEND_TIMEOUT_SECONDS`, default 10s).
- **Why not the Resend Python SDK:** it isn't in `requirements.txt`, and
  per-email `Idempotency-Key` header support would need verification;
  stdlib `urllib` gives exact header control with zero supply-chain
  surface. Documented trade-off — revisit if the SDK proves cleaner.
- **`build_studio_alert(notification)`** — plain-text email from the
  linked `ConsultationRequest`: reference (notification UUID), name,
  phone, email, project type/location/area/stage, locale, source,
  submitted timestamp, message. `reply_to` = visitor email only when a
  valid address was supplied.
- **`studio_alert_config()`** — fail-closed config resolution.
- **`send_studio_alert(notification, provider=None)`** — orchestrator;
  injectable provider for tests. Returns `DeliveryResult`; raises typed
  errors. **Does not mutate the outbox row** — status transitions belong
  to the future dispatcher.

## Configuration (all env-driven, all safe defaults)

| Variable | Default | Notes |
|---|---|---|
| `CONSULTATION_EMAIL_ENABLED` | `false` | Master switch — delivery off until explicitly enabled |
| `RESEND_API_KEY` | `""` | Secret; Render `sync:false` when activated |
| `RESEND_FROM_EMAIL` | `""` | Must be on a Resend-verified sending domain |
| `CONSULTATION_NOTIFY_TO` | `""` | Comma-separated studio recipients; no hardcoded addresses |
| `RESEND_TIMEOUT_SECONDS` | `10.0` | Per-request timeout |

Missing config while enabled → `EmailConfigError` naming **only the
missing variable names** — never values. `.env.example` gained commented
placeholders only.

## Idempotency strategy

`Idempotency-Key: studio-alert/<notification-pk>` — deterministic per
outbox row. Resend retains keys ~24h; the database outbox (unique
`(consultation, notification_type)` + status lifecycle) remains the
authoritative dedupe. Provider-level idempotency is a second safety net
for retries within the retention window.

## Error taxonomy (distinct, PII-free)

| Condition | Exception | Retryable? |
|---|---|---|
| Disabled | `DeliveryResult(delivered=False, "disabled")` | n/a — no-op |
| Missing/invalid config | `EmailConfigError` | fix config |
| HTTP 429 | `EmailRateLimitError` (status=429) | yes, after backoff |
| HTTP 409 `concurrent_idempotent_requests` | `EmailConcurrentIdempotentError` | yes — same key + identical payload |
| HTTP 409 `invalid_idempotent_request` | `EmailInvalidIdempotentError` | **no** — payload drift bug; investigate |
| Other HTTP error | `EmailProviderError` (status + provider error *name* only) | per status |
| HTTP 2xx, malformed/unusable body | `EmailMalformedResponseError` | yes — ambiguous success; same key dedupes |
| Timeout | `EmailTimeoutError` | yes — send may have happened; outbox dedupe governs |
| Network failure | `EmailNetworkError` | yes |

Provider error **messages** are deliberately not propagated (they can
echo request fields); only the machine-readable `name` is kept, capped
at 100 chars, and drives 409 subclassification. API keys never appear in
exceptions or logs — the only log line emits the notification UUID and
provider email ID.

### Ambiguous-success handling (N2.3 hardening)

A 2xx response with invalid JSON, non-object JSON, or a missing/invalid
`id` raises `EmailMalformedResponseError` — the email may have been
accepted, so the dispatcher must retry with the **same idempotency key
and byte-identical payload**; Resend dedupes within its ~24h window and
the outbox remains authoritative. Raw response bodies are never included
in the exception.

### Timeout validation

`RESEND_TIMEOUT_SECONDS` is stored as a raw string and validated at send
time: must parse as a finite number in **1–60 seconds** (default 10).
Zero, negative, non-numeric, infinite, NaN and out-of-range values raise
`EmailConfigError` naming the variable only. Disabled delivery
short-circuits before validation — a bad value can't break disabled mode.

### Subject sanitization

The visitor name in the subject passes through `_subject_safe_name`:
CR/LF stripped, whitespace collapsed, capped at 200 chars with ellipsis.
The consultation record is never modified.

## Tests — `api/apps/content/test_email.py` (32 tests)

Payload shape/headers/idempotency key, sender + configurable recipients,
success + provider ID, 429, 422 (message body not leaked), timeout,
network failure, disabled-no-send, missing-config fail-closed,
comma-separated recipients, builder fields + reply-to rules, no-PII-in-
logs, and outbox/enquiry state untouched by delivery — plus N2.3:
malformed 2xx bodies (invalid JSON, non-object, missing/empty/non-string
`id`), both 409 idempotency variants + generic 409, timeout range
validation (below/above/non-numeric/infinite/NaN, disabled-mode bypass),
CR/LF + length subject sanitization, and invalid-email reply-to
suppression.

**Results:** backend **89/89 OK** on both SQLite and PostgreSQL 16
(throwaway container); frontend **23/23 pass**.

## Security review

- No secrets in code, tests, or docs; `.env.example` placeholders only.
- No PII in exceptions, logs, or the outbox model (link-by-FK preserved).
- Sender/recipient fully env-driven; fail-closed when incomplete.
- `reply_to` exposes the visitor email only to the studio recipient —
  intended, since the studio must reply to the enquirer.
- Public POST path unchanged: still returns the same 201; no email work
  added to the request cycle.

## What remains disabled / out of scope

Delivery is inert until N3+: no dispatcher command, no Render Cron Job,
no retry/lease processing, no customer confirmation email, no WhatsApp,
no production env changes, no DNS work.

## Prerequisites for real delivery (N3+)

1. Resend account + **verified sending domain** (DNS records).
2. `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONSULTATION_NOTIFY_TO`
   configured on Render (`sync:false` secrets).
3. Client confirmation that `architecture@kalakaardesignstudios.com`
   (or chosen mailbox) is monitored.
4. Dispatcher stage: due-row selection, `select_for_update(skip_locked)`,
   status transitions, stale-`processing` lease recovery, bounded
   `last_error` writes.
