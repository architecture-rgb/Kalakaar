# Stage N1 — Consultation Notification Outbox (Persistence Only)

Date: 2026-12-25 · Branch: `feature/consultation-notification-outbox-n1` · Base: `origin/main` @ `de3a5b9`

## Objective

Guarantee that every persisted consultation enquiry has a durable,
transactional record that a studio notification is owed — without sending
anything yet. Delivery is a later stage.

## Data model

New model `ConsultationNotification` (`api/apps/content/models.py`):

| Field | Purpose |
|---|---|
| `consultation` | FK → `ConsultationRequest` (`related_name="notifications"`, CASCADE) |
| `notification_type` | `studio_alert` (only type so far; choices allow `customer_receipt` later) |
| `status` | `pending` → `processing` → `sent` / `failed` |
| `attempt_count` | delivery attempts so far |
| `next_attempt_at` | NULL = due immediately |
| `last_attempted_at`, `sent_at` | timestamps |
| `last_error` | `CharField(500)` — bounded so provider errors can't become a PII store |
| `created_at`, `updated_at` | standard |

Constraints/indexes:

- `UniqueConstraint(consultation, notification_type)` — one outbox row per
  notification type per enquiry; different types coexist.
- `Index(status, next_attempt_at)` — the dispatcher's due-work query.

**No PII in the outbox row** — it links to the consultation; name/phone/
email/message live only on `ConsultationRequest`.

## Migration

`api/apps/content/migrations/0005_consultationnotification.py` —
`CreateModel` only. **No data migration**: historical enquiries get no
backfilled notifications (intentional — see "not implemented").

## Transaction integration

`ConsultationRequestView._persist_with_notification()` wraps
`serializer.save()` + `create_studio_notification()` in one
`transaction.atomic()` block:

- New enquiry ⇒ enquiry row **and** pending `studio_alert` row commit
  together or not at all.
- If notification creation raises, the enquiry rolls back (verified by
  test — both counts remain 0).
- The module-level `create_studio_notification()` seam exists so tests
  can simulate infrastructure failure without mocking the ORM.

Preserved behavior:

- Honeypot (`website` filled) → 201 receipt, **no** enquiry, **no**
  notification.
- Validation failure → 400 before any write.
- Replayed `client_request_id` → early return before creation; cannot
  duplicate enquiries **or** notifications.
- `IntegrityError` race recovery unchanged — the winning transaction
  wrote its own notification, so the recovered path needs none.
- Keyless submissions each create their own enquiry + notification
  (distinct logical submissions, as before).

## Admin visibility

`ConsultationNotificationInline` (TabularInline, fully read-only,
`can_delete=False`) on `ConsultationRequestAdmin` shows type, status,
attempts, next/last-attempt and sent timestamps. `last_error` is
**deliberately excluded** from the inline — provider errors could echo
PII; staff see status/attempts only.

## Tests

New `ConsultationNotificationOutboxTests` (9 tests) in
`api/apps/content/tests.py`:

1. New enquiry → exactly one pending `studio_alert`, all counters zero.
2. Notification failure → enquiry rolls back (0/0 rows).
3. Honeypot → 0/0.
4. Invalid payload → 400, 0/0.
5. Replayed key → 1 enquiry, 1 notification.
6. Keyless double-submit → 2/2 (documents intended semantics).
7. Second notification type allowed; same type → `IntegrityError`.
8. Legacy enquiry replay → receipt, **no** backfilled notification.
9. Admin inline registered and fully read-only.

Existing concurrency test updated: SQLite serializes writers and can
raise `database table is locked` where Postgres blocks on the row lock;
workers now retry briefly (mirroring real client resubmission with the
same idempotency key). Assertions unchanged — still 4×201 and exactly
1 enquiry row, now also asserting exactly 1 outbox row so the
IntegrityError race path is proven not to duplicate notifications.

**Results:** `python manage.py test apps` — **57/57 OK** (3 consecutive
runs). Web: `node --test tests/*.test.mjs` — **23/23 pass**.

## Deliberately NOT implemented (later stages)

- No email/SMTP/provider config, no API keys, no new env vars.
- No actual send path — rows sit `pending` until a dispatcher exists.
- No Celery/RQ/Redis/worker; no Render Cron job.
- No customer confirmation email.
- No `processing`/`sent`/`failed` transitions yet (fields exist).
- No backfill for enquiries submitted before this migration.
- No production settings or deployment changes.

## N2–N4 dispatcher contract (for the delivery stage)

The outbox schema is designed around these rules; implement them exactly:

1. **Due work:** a notification is due when `status = 'pending'` AND
   (`next_attempt_at` IS NULL OR `next_attempt_at <= now()`). NULL means
   "due immediately" — never treat it as "never".
2. **Concurrent claiming:** select due rows with
   `select_for_update(skip_locked)` inside a short transaction so
   overlapping dispatchers never claim the same row.
3. **Transaction boundary:** claim/transition (`pending → processing`)
   inside a short DB transaction; perform the actual email/provider
   call **outside** any long-running transaction. Never hold a row lock
   across a network call.
4. **Stale recovery:** a row stuck in `processing` (dispatcher crash
   mid-send) must be recoverable — use a lease (e.g. reclaim
   `processing` rows whose `last_attempted_at`/lease timestamp is older
   than a threshold) or an equivalent mechanism decided in N2.
5. **Deduplication:** delivery identity is the notification record's
   primary key — a `sent` row is never re-sent; replays of the enquiry
   can never create a second outbox row (unique constraint + view logic).
6. **Failure isolation:** notification failure must NEVER roll back or
   block the persisted enquiry — the enquiry's 201 is already committed
   before any dispatch runs. Record the failure on the row
   (`status`, `attempt_count`, `last_attempted_at`, bounded
   `last_error`) and let the retry schedule handle it.

## Remaining dependencies for Stage N2 (delivery)

1. Client confirmation that `architecture@kalakaardesignstudios.com` is
   a monitored mailbox (recipient, not necessarily sender).
2. Transactional email provider choice + verified sending domain
   (SPF/DKIM) — Resend/Postmark/SES candidates.
3. `EMAIL_*`/provider env vars on Render (`sync:false` secrets).
4. Dispatcher design: Render Cron Job running a
   `send_pending_notifications` command (free-tier compatible) vs.
   in-request best-effort send — decide with retry/backoff semantics.
5. Customer-confirmation decision (only if `email` field non-blank).
