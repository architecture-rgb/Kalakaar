# Stage N3 — Transactional Outbox Dispatcher & Retry Engine

Branch: `feature/consultation-notification-dispatcher-n3` (from `origin/main@717057d`, which contains merged N1 outbox + N2 Resend provider).

Scope: claim due outbox rows safely under overlapping cron runs, call the N2 Resend adapter **outside** any DB transaction, apply a bounded retry policy, and surface everything in admin — all while `CONSULTATION_EMAIL_ENABLED=false` keeps production inert.

## Files changed

- `api/apps/content/dispatch.py` (new) — claiming, lease, retry classification, outcome writes
- `api/apps/content/management/commands/send_pending_notifications.py` (new) — CLI entry point
- `api/apps/content/models.py` — 3 new fields + status choice
- `api/apps/content/migrations/0006_consultationnotification_last_error_code_and_more.py` (new)
- `api/apps/content/admin.py` — `last_error_code` added to the read-only inline
- `api/apps/content/test_dispatch.py` (new) — 32 tests

## Model changes (migration 0006)

| Field | Purpose |
|---|---|
| `lease_expires_at` (nullable DateTime) | Crash-recovery lease; set at claim, cleared on outcome |
| `payload_fingerprint` (CharField 64, blank) | SHA-256 over the exact Resend request material |
| `last_error_code` (CharField 50, blank) | Safe machine-readable code for admin |
| `status` choices | added `review` |

`last_error` (existing, 200 chars) now stores only sanitized text: typed provider errors contribute `ClassName: status + provider error name`; unclassified exceptions contribute the class name only — never raw provider bodies or enquiry data.

## Architecture

```
cron → send_pending_notifications
         └─ dispatch_due_notifications(batch_size, provider?, dry_run?)
              ├─ studio_alert_config() → None ⇒ disabled: return, no claims
              ├─ _count_due(now)        → stats.due
              ├─ claim_next()            → ONE short transaction.atomic() PER ROW:
              │     select_for_update(skip_locked=True)
              │     filter studio_alert AND (pending AND due) OR (processing AND lease expired)
              │     order by created_at LIMIT 1
              │     fingerprint check → drift? REVIEW : claim
              │       (status=processing, lease=claim_time+120s, attempt_count+=1,
              │        last_attempted_at=claim_time, fingerprint stored)
              │     COMMIT  ← locks released before any network I/O
              └─ per claimed row (autocommit, no transaction held):
                    send_studio_alert(row, provider)
                    ├─ success → _record_outcome(SENT, sent_at=completion_time) guarded by lease
                    └─ typed exception → _classify → retry/review/failed
                          (next_attempt_at = completion_time + backoff)
```

Provider calls happen strictly after the claim transaction commits — verified by a test asserting `connection.in_atomic_block is False` inside `provider.send` (run under `TransactionTestCase` so the assertion isn't masked by the test wrapper transaction).

## Claiming & lease

- **Due predicate:** `status=pending AND (next_attempt_at IS NULL OR next_attempt_at <= now)` **or** `status=processing AND (lease_expires_at IS NULL OR lease_expires_at < now)` (crash recovery). A `processing` row with a NULL lease is anomalous — claims always set a lease and outcomes clear lease+status together — so it can only arise from manual DB edits; treating it as recoverable prevents a permanently wedged row without affecting normal lease behavior.
- **`skip_locked=True`** inside a single short transaction makes overlapping cron executions safe on PostgreSQL — each dispatcher only sees rows no one else holds. SQLite does not implement the required row-locking behavior (`select_for_update`/`skip_locked` are no-ops there), so the overlapping-dispatcher concurrency test is intentionally **PostgreSQL-only** (`skipUnless(connection.vendor == "postgresql")`); on SQLite it is skipped rather than falsely claiming equivalent locking semantics.
- **Just-in-time claiming:** rows are claimed one at a time (`claim_next`, `LIMIT 1`), each in its own short transaction immediately before its provider call — not as a batch. This guarantees every row's lease covers its own send: a slow earlier notification can never consume a later row's lease budget (the failure mode of a shared batch lease, where row N's 120 s lease could expire while still queued behind earlier sends).
- **Lease = 120 s** (`LEASE_SECONDS`) from the row's own claim time, vs maximum Resend timeout 60 s — >2× margin, so an ordinary in-flight request is never reclaimed. A `processing` row whose lease expired means the dispatcher died mid-send. Lease limit: a provider call that legitimately exceeds ~120 s (impossible via the enforced 60 s timeout, but possible via a hung process) becomes reclaimable — the lease-guarded outcome write then prevents the stale dispatcher from corrupting state, and the same idempotency key + identical payload make any duplicate provider-side attempt dedupe safely.
- **Outcome writes are lease-guarded:** `_record_outcome` updates only `WHERE pk=? AND status=processing AND lease_expires_at=<our lease>`. If a second dispatcher reclaimed the row (lease changed), our late result is discarded (`lost_claim`) rather than clobbering the new owner's state — this also prevents a zombie dispatcher that finished a slow send from overwriting a fresh claim.
- **Per-notification timestamps:** `sent_at`, `next_attempt_at` (retry scheduling) and `updated_at` are all written from the row's own provider-completion time (`timezone.now()` captured after `send_studio_alert` returns/raises), not the dispatch invocation time — so backoff and age calculations reflect when each send actually finished, even late in a long batch.

## Retry policy

Backoff: `min(30 * 2^(attempt-1), 3600)` seconds (30 s → 1 h cap). Bounds: `MAX_ATTEMPTS=8`, `MAX_AGE=23 h`.

| Exception | Code | Retryable | Ambiguous |
|---|---|---|---|
| `EmailRateLimitError` (429) | `rate_limited` | yes | no |
| `EmailProviderError` 5xx | `provider_5xx` | yes | no |
| `EmailNetworkError` | `network_error` | yes | **yes** |
| `EmailTimeoutError` | `timeout` | yes | **yes** |
| `EmailMalformedResponseError` | `malformed_response` | yes | **yes** |
| `EmailConcurrentIdempotentError` (409 in-flight) | `concurrent_idempotent` | yes | yes |
| `EmailInvalidIdempotentError` (409 payload mismatch) | `invalid_idempotent` | **no → failed** | no |
| `EmailProviderError` other 4xx | `provider_4xx` | **no → failed** | no |
| `EmailConfigError` | `config_error` | **no → failed** | no |
| anything else | `unexpected_error` | yes | yes |
| `DeliveryResult(delivered=False)` | `not_delivered` | yes (defensive) | no |

`EmailNetworkError` is ambiguous: `urllib` `URLError`/`OSError` cannot positively prove the request was never transmitted (the failure may occur after Resend accepted it), so it shares the conservative retry window — past `RETRY_WINDOW` it transitions to `review`/`ambiguous_expired` rather than retrying blindly.

The last row is defensive only: `send_studio_alert` returns `delivered=False` solely when delivery is disabled, which the dispatcher already short-circuits before claiming — but if that path ever became reachable, the row returns to `pending` with backoff and is **never** marked `sent` without a confirmed provider accept.

Terminal states: `failed` (definitive error, max attempts, max age) and `review` (ambiguity past the window, or payload drift). Every transition preserves the machine-readable `last_error_code`; `next_attempt_at` is cleared on terminal states.

## Ambiguous-delivery handling

Resend retains `Idempotency-Key` for ~24 h. Retries always reuse `studio-alert/<notification-pk>` **and the identical payload** (enforced by the fingerprint, below), so a retry inside the window cannot double-send.

- **Ambiguous** = the provider may have accepted the message (timeout, network/transport failure, malformed 2xx, concurrent-idempotent 409): retried with the same key+payload.
- **Definitive** = provider explicitly rejected (4xx, invalid-idempotent 409, config) → `failed`, no retry.
- **`RETRY_WINDOW = 20 h`** — conservative deadline below the ~24 h retention. An ambiguous failure whose notification is older than 20 h stops automatic retry → `review`/`ambiguous_expired`. Rationale: past this point the key may have expired, so a retry could create a *second* email for an enquiry that was actually delivered; a human must check Resend's dashboard before deciding.
- `MAX_AGE = 23 h` caps everything regardless of class.
- No new idempotency key is ever generated automatically.

## Payload integrity

`payload_fingerprint` = SHA-256 over the exact Resend request material: `to`, `from`, `subject`, `text`, `reply_to`, `idempotency_key` — built by the same `build_studio_alert` the sender uses, so the fingerprint can't drift from reality.

- **First claim:** fingerprint absent → stored, send proceeds.
- **Retry:** fingerprint present → recomputed and compared. Identical → same key + same payload retried (test asserts byte-identical `text` and `idempotency_key` across attempts).
- **Drift** (enquiry edited, or recipient/sender config changed after sending began): → `review`/`payload_changed`, **no send attempted**. A human decides whether a new key/payload is appropriate — the system never silently changes the payload under a reused key.

## Management command

```
python manage.py send_pending_notifications [--batch-size N] [--dry-run]
```

- `--batch-size` clamped to 1–500 (default 25).
- `--dry-run` reports the due count without claiming, incrementing, or sending.
- Disabled delivery prints `Email delivery disabled — nothing to do.` and exits — zero claims, zero network.
- Output is PII-free: counts plus notification UUID → outcome/code only.

## Admin

The `ConsultationNotification` rows appear only through the **fully read-only** `ConsultationNotificationInline` on the `ConsultationRequest` admin (`readonly_fields` covers every displayed field, `can_delete = False`). There is **no standalone `ConsultationNotificationAdmin`** and **no admin requeue action** — staff can observe status, attempts, last/next attempt, sent timestamp, and the safe `last_error_code`, but cannot modify delivery state through the admin UI.

Manual intervention therefore requires controlled operational access (Django shell on the API host). Any such change is deliberate and outside the application's audit trail, so it must follow a documented runbook. An explicit, permission-gated, audited requeue action is deferred to stage N4; until then, terminal `failed`/`review` rows are never re-armed automatically.

**Ambiguous-expired rows need special handling.** A `review` row with `last_error_code = ambiguous_expired` means Resend may already have accepted the email and its idempotency key may have expired. Requeueing it — by any means — triggers another real send attempt under the same key; if the original was delivered and the key has expired, this can produce a duplicate studio alert. Requeue only after confirming in the Resend dashboard whether the email was accepted, and prefer resolving via a new enquiry reference rather than re-arming the same outbox row.

## Test results

| Suite | Result |
|---|---|
| Backend, SQLite | **121 tests — 119 passed, 2 skipped** (the two PostgreSQL-only concurrency tests) |
| Backend, PostgreSQL 16 (throwaway container) | **121/121 OK**, clean teardown |
| Frontend `node --test web/tests/*.test.mjs` | **23/23 pass** |
| `git diff --check` | clean |

32 dispatcher tests cover: disabled→no claims/sends, NULL vs future `next_attempt_at`, success→sent, 429/5xx/network/timeout/malformed→retry, old-network-error→`ambiguous_expired` review without re-arming, invalid-409 & 4xx & config→terminal, max attempts, max age, ambiguous-past-window→review, stale-lease reclaim (expired→sent, active→untouched, NULL-lease anomaly→recovered), just-in-time per-claim lease freshness, `delivered=False`→never-sent defensive path, payload drift→review + identical-payload retry + drifted-first-row does not stall later sends in the same run, no resend after sent, lease-guarded outcome discard + safe reclaim under the same idempotency key, overlapping-dispatcher concurrency (each row sent exactly once — real `skip_locked` on PG16; skipped on SQLite where row locking doesn't exist), slow-first-send regression proving a later row is claimed with a fresh lease while an earlier send is still in flight (PG16), provider-outside-transaction, accurate per-notification `sent_at`/retry timestamps, enquiry intact after failure, no PII in `last_error`, and command dry-run/disabled.

All provider calls are mocked (`FakeProvider`/`CountingProvider`); zero live Resend requests.

## Security review

- No credentials, API keys, or env values in code, logs, exceptions, or `last_error`.
- `last_error` capped at 200 chars; unclassified exceptions persist class name only.
- Logs emit counts and notification UUIDs — never names, phones, emails, or message bodies.
- Provider call occurs outside transactions; claim commits before network I/O.
- Enquiry row is never mutated by dispatch — failure cannot roll back or alter the consultation.
- No customer-facing email path exists.

## Manual Cron deployment requirements (later stage — NOT done here)

- Render Cron Job running `python manage.py send_pending_notifications` on the API service, suggested every 5 min, `--batch-size` sized to enquiry volume.
- Command is idempotent and safe under overlap; `--dry-run` available for verification.
- Only create the cron **after** `CONSULTATION_EMAIL_ENABLED=true` is approved — until then each run is a no-op by design.

## Remaining activation prerequisites

1. Resend account + verified sending domain.
2. Render env: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONSULTATION_NOTIFY_TO` (confirmed monitored mailbox), `CONSULTATION_EMAIL_ENABLED=true`.
3. Migration 0006 deployed (ships with this branch).
4. Cron job created per above.
5. Supervised first real send + Resend dashboard verification.

## Out of scope (unchanged)

No live Resend calls, no real email/WhatsApp, no production Neon/Render/env/DNS changes, no cron creation, `docs/PROGRESS.md` untouched (stash preserved), `stash@{0}` unmodified.
