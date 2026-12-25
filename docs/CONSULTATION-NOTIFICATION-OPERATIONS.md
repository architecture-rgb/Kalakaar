# Consultation Notification Operations Runbook

Stage N4 — transactional outbox → dispatcher → Resend → audited admin
recovery. This document describes the **implemented** system only.
Status of deployment is covered in §I.

Source of truth: `api/apps/content/{models,notifications,dispatch,
recovery,admin,forms}.py`, `api/apps/content/management/commands/
send_pending_notifications.py`, migrations `0005`–`0009`.

---

## A. Architecture and lifecycle

```
Visitor submits enquiry (POST /api/consultations/)
  └─ ONE DB transaction:
       ConsultationRequest row  +  ConsultationNotification row
       (status=pending, generation=1)
            │  enquiry is persisted even if email never sends
            ▼
Dispatcher (send_pending_notifications / future Render Cron)
  └─ claims due rows one at a time (SELECT … FOR UPDATE SKIP LOCKED,
     120 s lease per row), calls Resend OUTSIDE any transaction,
     then writes the outcome guarded by the lease
            ▼
Resend API (https://api.resend.com/emails)
  └─ Idempotency-Key: studio-alert/<notification UUID>
            ▼
Django Admin — Content → Consultation notifications
  └─ read-only monitoring + three separately permissioned,
     audited recovery actions (requeue / supersede / mark accepted)
```

Four distinct things must never be conflated:

| Concept | Meaning |
|---|---|
| Customer enquiry persistence | The `ConsultationRequest` row — committed with the notification intent in one transaction. Email failure never loses the enquiry. |
| Notification intent | The `ConsultationNotification` outbox row — records that a studio alert is owed. |
| Provider API acceptance | Resend returned 2xx with an email `id`. Recorded as `status=sent` + `provider_email_id`. **Not** inbox delivery. |
| Actual inbox delivery | Bounce, complaint, spam-foldering and delivery happen after acceptance and are **outside our visibility**. `sent` never claims this. |

---

## B. Status glossary

`ConsultationNotification.status` (`NotificationStatus`):

| Status | Meaning |
|---|---|
| `pending` | Due for dispatch (or waiting for `next_attempt_at` backoff). Dispatcher-owned. |
| `processing` | Claimed by a dispatcher; `lease_expires_at` bounds the in-flight provider call (120 s). Outcome write is lease-guarded. |
| `sent` | Provider API **accepted** the message (`sent_at` + `provider_email_id` set). Not inbox delivery. |
| `failed` | Terminal automatic failure — definitive error, `max_attempts`, `max_age`, `invalid_idempotent`, `provider_4xx`, `config_error`. Eligible for audited requeue. |
| `review` | Human attention required — `payload_changed`, `ambiguous_expired`, or other flagged states. Recovery only via audited actions. |
| `superseded` | Retired by an audited supersede; replaced by generation+1. Never dispatched, never live under the partial unique index. |

Field glossary:

| Field | Meaning |
|---|---|
| `last_error_code` | Machine code of the **latest attempt's** classification (`rate_limited`, `timeout`, …) or a review/terminal flag (`payload_changed`, `ambiguous_expired`). Preserved independently of `terminal_reason`. |
| `terminal_reason` | Why the row went terminal (`max_attempts`, `max_age`, `invalid_idempotent`, `provider_4xx`, `config_error`, `ambiguous_expired`, `payload_changed`). Kept separate so the latest attempt class survives. |
| `had_ambiguous_attempt` | Sticky flag: at least one provider attempt had an uncertain outcome (timeout, network error, malformed 2xx, `concurrent_idempotent`, `unexpected_error`, crashed-dispatcher lease). **Never cleared** by later definitive outcomes or success. |
| `provider_email_id` | Opaque Resend email ID, written **only** on confirmed 2xx acceptance; never overwritten with empty; never written for failed/ambiguous outcomes. |
| `first_attempted_at` | Timestamp of the FIRST provider request; set once at first claim, never overwritten. Anchors the ~20 h idempotency window (falls back to `created_at` for legacy rows). |
| `payload_fingerprint` | SHA-256 over the exact Resend request material (recipients, sender, subject, body, reply-to, idempotency key). Computed at first claim; a later mismatch → `review`/`payload_changed`. |
| `generation` | Supersede lineage counter; generation 1 is the original row. Unique per (consultation, type, generation). |
| `supersedes` / `superseded_notification_id` | Self-FK (SET_NULL) to the predecessor plus an immutable 32-char hex UUID snapshot that survives predecessor deletion. |
| `manual_requeue_count` | Display-only count of requeues on **this** row. The hard limit lives on audit rows. |
| `lease_expires_at` | Dispatcher claim deadline; cleared on every outcome write. |

`NotificationRequeueAudit` (append-only, immutable via admin) records
every manual action: actor, action (`requeue`/`supersede`/`mark_accepted`),
previous/new status, previous error code, terminal-reason snapshot,
mandatory operator reason (≤2000 chars), verification outcome/evidence,
retry-ceiling acknowledgement, generation at action.

---

## C. Error and retry decision table

Provider exceptions are classified in `dispatch._classify()`:

| `last_error_code` | Source | Retryable | Ambiguous | Automatic outcome |
|---|---|---|---|---|
| `rate_limited` | HTTP 429 | yes | no | pending + backoff |
| `provider_5xx` | HTTP 5xx | yes | no | pending + backoff |
| `provider_4xx` | other HTTP 4xx | **no** | no | `failed` (terminal) |
| `network_error` | URLError/OSError | yes | **yes** | pending + backoff; ambiguity window applies |
| `timeout` | socket/urllib timeout | yes | **yes** | same |
| `malformed_response` | 2xx with unusable body | yes | **yes** | same |
| `concurrent_idempotent` | HTTP 409 `concurrent_idempotent_requests` | yes | **yes** | same — same key+payload dedupes correctly |
| `invalid_idempotent` | HTTP 409 `invalid_idempotent_request` | **no** | no | `failed` — key reused with different payload; bug indicator, never auto-retried |
| `config_error` | missing/invalid env config while enabled | **no** | no | `failed` — fix config first |
| `unexpected_error` | anything unclassified | yes | **yes** | pending + backoff |
| `not_delivered` | defensive: `delivered=False` result | yes | no | pending + backoff (never marks sent) |

Terminal/flag codes written by the dispatcher itself:

| Code | Meaning |
|---|---|
| `max_attempts` | `attempt_count >= 8` on a retryable failure → `failed`. |
| `max_age` | notification older than 23 h (`created_at` basis) → `failed`. |
| `ambiguous_expired` | ambiguous row whose first attempt is older than the 20 h window → `review`, **zero provider calls**. |
| `payload_changed` | fingerprint drift at claim time → `review`, zero provider calls. |

Retry mechanics:

- **Backoff:** `min(30 × 2^(attempt-1), 3600)` seconds — 30 s, 60 s, 120 s …
  capped at 1 h.
- **Attempt ceiling:** `MAX_ATTEMPTS = 8`.
- **Age ceiling:** `MAX_AGE = 23 h` from `created_at`.
- **Ambiguity window:** `RETRY_WINDOW = 20 h` from `first_attempted_at`
  (fallback `created_at`) — deliberately below Resend's ~24 h
  idempotency-key retention so a retried key still dedupes.
- **Stale-lease recovery:** a `processing` row whose lease expired (or is
  NULL — only reachable via manual DB edits) is reclaimed through the
  normal claim path **as an ambiguous attempt**: `had_ambiguous_attempt`
  is set because the previous dispatcher may have completed the provider
  call but crashed before writing its outcome — indistinguishable from
  "never sent". Inside the window it retries with the identical key and
  payload; past the window it goes straight to `review`/
  `ambiguous_expired` with no provider call.
- **Lease-guarded outcomes:** every post-send write requires
  `status=processing AND lease_expires_at=<our lease>`; a lost race
  discards the result (`lost_claim`) rather than clobbering the new
  owner's state. Provider calls happen outside any transaction; claims
  are just-in-time so each lease covers its own call.
- `provider_email_id` is written **only** on confirmed acceptance and is
  never overwritten with an empty value.

---

## D. Django Admin operations

Entry points (all under **Django admin → Content**):

- **Consultation notifications** — dedicated changelist: consultation
  ref, type, generation, status, attempts, last/next attempt,
  `provider_email_id`, ambiguity flag, `terminal_reason`. Filters:
  status, type, `last_error_code`, ambiguity. Search: notification UUID,
  consultation id / `client_request_id`, provider email ID. Detail view
  is fully read-only; add/change/delete are disabled.
- **Consultation requests** — the notification inline remains fully
  read-only.
- **Notification requeue audits** — append-only history; add/change/
  delete disabled.

### Permissions

Three **separate** model permissions (granted via Django admin → Users
or Groups → Permissions, like any other permission):

| Permission | Gates |
|---|---|
| `can_requeue_notification` | Requeue changelist action + `/requeue/` view |
| `can_supersede_notification` | Supersede changelist action + `/supersede/` view |
| `can_mark_notification_accepted` | Mark-accepted changelist action + `/mark_accepted/` view |

View permission (`view_consultationnotification`) shows records only —
it never implies recovery rights; each view raises `PermissionDenied`
server-side and the service layer re-validates independently.

All three actions use an **intermediate confirmation form** (never a
one-click bulk action), are capped at **25 rows** per submission, process
each row independently, and report every success/skip with its reason.

Common requirements:

- **Operator reason** — mandatory, ≤2000 chars, written to the audit.
- **Verification outcome** — required when any selected row has
  `had_ambiguous_attempt`: `accepted` routes to mark-accepted;
  `confirmed_not_accepted` permits recovery; `inconclusive`/blank blocks.
- **Verification evidence** — required whenever verification was
  performed (and always for mark-accepted).
- **Retry-ceiling acknowledgement** — required for requeue when any
  selected row is beyond the automatic ceiling (`terminal_reason` ∈
  {`max_attempts`,`max_age`}, `attempt_count >= 8`, or age > 23 h). The
  acknowledgement authorizes **one additional provider attempt beyond
  the ceiling** and is recorded on the audit row; `attempt_count` is
  never reset.
- **Root-cause-fixed confirmation** — required for requeue of
  `provider_4xx`/`config_error` rows.
- **Five-action limit** — at most 5 audited `requeue`+`supersede`
  actions per (consultation, notification_type) **across all
  generations**, recalculated under lock. `mark_accepted` is exempt.

### 1. Requeue — same payload, retry this row

Eligible: `failed` or `review` rows **except** `payload_changed`,
`invalid_idempotent`, rows with `provider_email_id`, and ambiguous rows
without `confirmed_not_accepted`.

Effect: `status → pending`, `next_attempt_at = now`, lease cleared,
`manual_requeue_count + 1`. **Preserved:** `attempt_count`,
`first_attempted_at`, `had_ambiguous_attempt`, `provider_email_id`,
`payload_fingerprint`, primary key (= same Resend idempotency key),
`last_error_code`, `terminal_reason`. The next dispatch retries the
identical payload under the identical key.

Use when: definitive failures (`rate_limited`, `provider_5xx`,
`provider_4xx` after fix, `config_error` after fix, `max_attempts`/
`max_age` with acknowledgement) or resolved ambiguity.

### 2. Supersede — retire payload-changed row, new generation

Eligible: **only** `review` rows with `last_error_code=payload_changed`
(and ambiguity resolved as above when flagged).

Atomic sequence (one transaction): lock consultation → lock+revalidate
notification → recount cross-generation audits → enforce limit of 5 →
old row `→ superseded` → create generation+1 (new UUID = **new idempotency
key**, `supersedes` FK + `superseded_notification_id` hex snapshot,
fresh fingerprint/counters) → audit on the new row.

Use when: the enquiry data legitimately changed after sending began —
the old payload must never be sent, and a new key/payload is required.

### 3. Mark accepted — record verified provider acceptance

Eligible: `failed`/`review` rows where Resend dashboard/API evidence
confirms the message **was accepted**. Requires reason + evidence +
optional `provider_email_id`.

Effect: `status → sent`, `sent_at = now`, provider ID persisted.
Records API acceptance only — **not** inbox delivery. Exempt from the
5-action limit.

### Allowed vs blocked — quick examples

| Situation | Action |
|---|---|
| `failed`/`rate_limited`, provider healthy again | Requeue |
| `failed`/`provider_4xx`, payload bug fixed | Requeue + root-cause-fixed |
| `failed`/`max_attempts`, operator accepts extra attempt | Requeue + ceiling ack |
| `review`/`payload_changed`, enquiry legitimately edited | Supersede |
| `review`/`ambiguous_expired`, dashboard shows **not** accepted | Requeue/Supersede + `confirmed_not_accepted` + evidence |
| Ambiguous row, dashboard shows **accepted** | Mark accepted |
| Ambiguous row, dashboard inconclusive | **Block** — escalate |
| `sent` or `provider_email_id` present | **Block** everything — already accepted |
| `pending`/`processing` | **Block** — dispatcher owns it |
| `invalid_idempotent` | **Block** — engineering investigation |
| 5 audited actions already on this enquiry/type | **Block** — engineering escape hatch only |

---

## E. Resend investigation procedure

For any `review` row or suspected duplicate/loss:

1. **Use `provider_email_id` when present** — it is the Resend email ID;
   look the message up directly in the Resend dashboard.
2. **Do not assume the dashboard searches by idempotency key.** The key
   (`studio-alert/<notification UUID>`) is our header; verify what the
   dashboard actually supports before relying on it.
3. For **ambiguous** attempts (no `provider_email_id`), investigate with
   the dashboard's available evidence: sending time window (around
   `last_attempted_at`/`first_attempted_at`), recipient address, subject
   fragment. The subject contains the enquirer name — match carefully.
4. **No search result is NOT proof of non-acceptance** — absence of a
   record may reflect indexing delay, filters, or retention. Only
   positive evidence counts.
5. **Inconclusive findings must block recovery.** Record
   `verification_outcome=inconclusive` mentally — the correct action is
   escalation, not requeue/supersede.
6. `sent` means **Resend API accepted for delivery** — bounce,
   complaint, and spam-foldering happen afterwards and are invisible to
   us. Never tell a customer "delivered" on this basis.
7. API keys: use the **least-privilege Sending access** scope where
   Resend supports it — this integration only ever calls
   `POST /emails`.

---

## F. Configuration and activation

All variables are environment-driven (`api/config/settings.py`,
`api/.env.example`). **Delivery is disabled by default and fails
closed.**

| Variable | Purpose | Required when |
|---|---|---|
| `CONSULTATION_EMAIL_ENABLED` | Master switch (`true`/`false`, default `false`) | always present; `false` → dispatcher is a no-op |
| `RESEND_API_KEY` | Resend API key (Sending scope) | when enabled — missing ⇒ `EmailConfigError`, whole run aborts before any claim |
| `RESEND_FROM_EMAIL` | Verified Resend sending-domain address | when enabled — same fail-closed rule |
| `CONSULTATION_NOTIFY_TO` | Comma-separated studio alert recipients | when enabled — must parse to ≥1 address |
| `RESEND_TIMEOUT_SECONDS` | Provider timeout, validated 1–60 s (default `10.0`) | optional; invalid ⇒ `EmailConfigError` naming the variable only |

Fail-closed behaviour: disabled ⇒ `dispatch_due_notifications` returns
`disabled` without claiming, incrementing attempts, or any network call.
Enabled-but-misconfigured ⇒ `EmailConfigError` raised **before** any row
is claimed, so no notification is stranded mid-flight by a config error.
Errors never contain key values, request bodies, or enquiry PII.

---

## G. Future Render Cron operations

Implemented command (exists in code, **no Cron job has been created**):

```
python manage.py send_pending_notifications [--batch-size N] [--dry-run]
```

- `--batch-size N` — max rows claimed this run; clamped to **1–500**
  (default 25).
- `--dry-run` — prints the due count only; claims nothing, sends
  nothing, increments nothing.
- Disabled delivery ⇒ prints `Email delivery disabled — nothing to do.`
  and exits 0.
- Output: `claimed/sent/retried/failed/review/lost_claim/due` counts
  plus per-notification `UUID -> outcome (code)` lines — **no PII**.
- `lost_claim` means another dispatcher won the lease race — expected
  under overlap, not an error.

**Suggested (not yet configured) cadence:** every 5 minutes. The
dispatcher is overlap-safe — `SELECT … FOR UPDATE SKIP LOCKED` on
PostgreSQL means concurrent runs claim disjoint rows; per-row leases +
lease-guarded outcomes prevent double-sends and clobbering. On SQLite
`skip_locked` is a no-op but SQLite serializes writers anyway.

---

## H. Incident response and recovery decision tree

```
Notification not arriving?
├─ status=pending, next_attempt_at in future → normal backoff, wait
├─ status=processing, lease fresh → in-flight, wait ≤120 s
├─ status=processing, lease expired/NULL → dispatcher crashed;
│   next run reclaims as AMBIGUOUS (had_ambiguous_attempt=True)
├─ status=failed
│   ├─ rate_limited / provider_5xx / timeout / network_error /
│   │   malformed_response / concurrent_idempotent / unexpected_error
│   │   → check provider health, then REQUEUE (same key+payload)
│   ├─ provider_4xx → fix payload/config cause, REQUEUE +
│   │   root-cause-fixed confirmation
│   ├─ config_error → fix env vars FIRST (fail-closed until then),
│   │   then REQUEUE + root-cause-fixed
│   ├─ invalid_idempotent → DO NOT requeue — engineering investigation
│   ├─ max_attempts / max_age → REQUEUE only with explicit
│   │   beyond-ceiling acknowledgement (one extra attempt, audited)
│   └─ provider_email_id present → already accepted; use
│       mark_accepted path only if status is wrong
├─ status=review
│   ├─ payload_changed → enquiry data drifted → SUPERSEDE (new gen/key)
│   ├─ ambiguous_expired → investigate Resend (§E); only
│   │   confirmed_not_accepted permits requeue/supersede;
│   │   accepted → mark_accepted; inconclusive → ESCALATE
│   └─ unresolved ambiguity → never mint a new key
├─ status=sent → API accepted; if customer reports non-receipt,
│   investigate bounce/complaint in Resend — outside our visibility
└─ 5 audited actions exhausted → engineering escape hatch only
```

Specific incidents:

- **Provider configuration failure** (`config_error`): fix env vars;
  dispatcher fails closed until valid. Then requeue affected rows with
  root-cause confirmation.
- **Rate limiting** (`rate_limited`): automatic backoff handles it;
  requeue only if the row went terminal.
- **Provider 4xx/5xx**: 5xx retries automatically; 4xx is terminal —
  fix cause before requeue.
- **Ambiguous delivery**: preserve `had_ambiguous_attempt`; resolve via
  Resend evidence before any recovery.
- **Expired idempotency window** (`ambiguous_expired`): the key may have
  expired at Resend — a blind resend could duplicate. Verify first.
- **Payload drift** (`payload_changed`): supersede is the only path —
  never requeue a drifted payload under the old key.
- **Retry exhaustion / recovery-limit exhaustion**: both are hard
  stops; engineering review required, not more retries.
- **Duplicate-email investigation**: check `provider_email_id`, Resend
  dashboard by recipient+time, and audit trail before concluding.
- **Retention:** audit rows cascade-delete with their
  `ConsultationRequest` — recovery history never outlives the enquiry.

**Never** reset `attempt_count`, `payload_fingerprint`,
`first_attempted_at`, `had_ambiguous_attempt`, or the notification UUID
(idempotency key) by hand — every one exists to prevent duplicate or
lost sends. All legitimate recovery goes through the audited actions.

---

## I. Deployment checklist

| Item | Status |
|---|---|
| Outbox model + consultation POST writes notification intent | **Implemented, merged** (N1, in `main`) |
| Resend provider adapter + message builder | **Implemented, merged** (N2, in `main`) |
| Dispatcher (`dispatch.py`), management command, admin inline | **Implemented, merged** (N3, PR #4 → `main`) |
| Traceability fields + `NotificationRequeueAudit` + migrations 0007 | **Committed locally** on `feature/consultation-notification-operations-n4` (`a2332d2`) — **not merged/deployed** |
| Audited recovery service + admin + permissions + migrations 0008–0009 | **Committed locally** (same branch, `2ced791`) — **not merged/deployed** |
| This runbook + N4 stage report | Working tree (uncommitted) |
| Production env vars (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONSULTATION_NOTIFY_TO`, `CONSULTATION_EMAIL_ENABLED=true`) | **Pending** — not configured; delivery stays disabled |
| Render Cron job for `send_pending_notifications` | **Not created** — proposed 5-min cadence only |
| Production migrations 0005–0009 applied | **Unverified** — Render Shell/migration access unavailable under the current Free-plan access; verify `showmigrations`/`migrate` in the deploy pipeline before enabling |
| Supervised email activation | **Pending** — enable only after migrations verified and a monitored test enquiry confirms end-to-end delivery |

N4 code is **not** deployed merely because N3 is. Nothing in N4 changes
production behaviour until merged, migrated, configured, and activated.
