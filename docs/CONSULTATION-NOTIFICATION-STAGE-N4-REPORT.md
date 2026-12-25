# Consultation Notification — Stage N4 Report

Branch: `feature/consultation-notification-operations-n4`
Base: `origin/main@ccf194a` (contains merged N3 via PR #4, incl. `bbd3912`)
Commits: `a2332d2` (N4.2), `2ced791` (N4.3) — local only, **not pushed/merged/deployed**
Scope: traceability/recovery data model, audited admin recovery, operations runbook.
No Resend calls, no real emails, no production/env/cron changes.

## N4.1 — Approved architecture (design stage)

Approved design for generation-based recovery:

- Generations: supersede retires a live row (`status=superseded`) and
  creates generation+1 with a **new UUID → new Resend idempotency key**.
- Constraints: `uniq_notification_generation`
  (consultation, type, generation) + partial
  `uniq_live_notification_per_consultation_type`
  (`status != 'superseded'` — **includes `sent`**: a delivered row still
  occupies the slot).
- Conservative backfill: `first_attempted_at = created_at` iff
  `attempt_count > 0`; `had_ambiguous_attempt` preserves historical
  uncertainty (multi-attempt → true regardless of status; processing →
  true; review/ambiguous_expired → true; single-attempt definitive →
  false; sent single-attempt → false).
- `supersedes` self-FK `SET_NULL` + immutable `superseded_notification_id`
  hex snapshot (survives predecessor deletion).
- `MANUAL_RECOVERY_LIMIT = 5` audited requeue+supersede actions per
  (consultation, type) across all generations, recalculated under lock.
- Stale/NULL-lease `processing` rows reclaimed as ambiguous; past the
  20 h window → `review`/`ambiguous_expired` with zero provider calls.

## N4.2 — Data model, migration 0007, dispatcher traceability (`a2332d2`)

**Commit `a2332d2`** — 4 files, +817/−28.

- `ConsultationNotification` += `provider_email_id`,
  `had_ambiguous_attempt` (sticky), `first_attempted_at`,
  `terminal_reason`, `manual_requeue_count`, `generation`, `supersedes`,
  `superseded_notification_id`; `superseded` status choice; constraint
  swap (dropped `uniq_notification_per_consultation_type`).
- New `NotificationRequeueAudit` model (UUID pk, actor PROTECT,
  action/previous/new status, error code + terminal-reason snapshots,
  operator reason ≤2000, verification outcome/evidence, generation).
- Migration `0007`: additive fields → conservative `RunPython` backfill
  → constraint swap → audit table. Verified via `sqlmigrate` on
  PostgreSQL 16 and SQLite; reversible where practical.
- Dispatcher: `claim_next` returns `(kind, pk, lease, review_code)`;
  sets `first_attempted_at` once; sets `had_ambiguous_attempt` on
  stale-lease reclaim and on every ambiguous classification (never
  cleared); routes any ambiguous row past `RETRY_WINDOW` to review
  without a provider call; persists `provider_email_id` only on
  confirmed acceptance (never overwrites with empty); writes
  `terminal_reason` on terminal transitions while preserving
  `last_error_code` as the latest attempt's class.
- Defect found in re-review and fixed pre-commit: `had_ambiguous_attempt`
  backfill ordering (sent check preceded the `attempt_count > 1` rule)
  — corrected so multi-attempt sent rows keep `True`.

**Tests:** 15 added (47 dispatcher tests total; 136 backend total).
PG16 136/136; SQLite 134 pass + 2 PG-only skips; frontend 23/23;
`makemigrations --check` and `git diff --check` clean.

## N4.3 — Audited admin recovery (`2ced791`)

**Commit `2ced791`** — 8 files, +1846.

- `recovery.py` service module: all business rules; every operation is
  `transaction.atomic()` → lock consultation → lock+revalidate
  notification → recount cross-generation audits → enforce limit →
  state change + audit commit together.
- `ConsultationNotificationAdmin`: read-only detail/changelist with
  generation, attempts, provider ID, ambiguity, terminal reason;
  status/type/error-code filters; UUID/consultation/provider-ID search;
  no add/edit/delete. `ConsultationRequest` inline stays read-only.
- `NotificationRequeueAuditAdmin`: visible, fully immutable.
- Permissions `can_requeue_notification`, `can_supersede_notification`,
  `can_mark_notification_accepted` (migration `0008`) — separate
  server-side checks per action; view permission never implies recovery.
- Actions via intermediate confirmation forms (≤25 rows/batch,
  per-row results with reasons):
  - **Requeue** — failed/review only; preserves payload, fingerprint,
    counters and idempotency key; blocks payload_changed,
    invalid_idempotent, provider-ID rows, unresolved ambiguity;
    requires root-cause-fixed for `provider_4xx`/`config_error` and
    **beyond-ceiling acknowledgement** (`max_attempts`/`max_age`,
    `attempt_count >= 8`, or age > 23 h) — recorded on the audit via
    `retry_ceiling_acknowledged` (migration `0009`).
  - **Supersede** — review/`payload_changed` only; atomic generation+1
    creation with new key, predecessor FK + hex snapshot; audit on the
    new generation.
  - **Mark accepted** — failed/review; requires reason + evidence +
    optional provider ID; sets `sent`/`sent_at`; exempt from the
    5-action limit; records API acceptance, not inbox delivery.
- `accepted` verification outcome always routes to mark-accepted
  (fail closed); `inconclusive` blocks recovery.

**Tests:** 34 new in `test_recovery.py` (170 backend total).
PG16 170/170 incl. PG-only threaded concurrency; SQLite 167 pass +
3 PG-only skips; frontend 4/4 files; `makemigrations --check` and
`git diff --check` clean.

## N4.4 — Operations runbook (working tree)

- `docs/CONSULTATION-NOTIFICATION-OPERATIONS.md` — architecture,
  status/error glossaries, retry decision table, admin operations,
  Resend investigation procedure, env configuration, future cron
  guidance, incident decision tree, deployment checklist.

## Migrations

| Migration | Content | Status |
|---|---|---|
| `0005` | `ConsultationNotification` outbox model | merged (N1) |
| `0006` | dispatcher fields (`last_error_code`, lease, fingerprint, …) | merged (N3) |
| `0007` | N4.2 traceability fields, `superseded`, constraints, `NotificationRequeueAudit`, backfill | committed `a2332d2` |
| `0008` | three recovery permissions (`AlterModelOptions`) | committed `2ced791` |
| `0009` | `retry_ceiling_acknowledged` on audit | committed `2ced791` |

Production migration state **unverified** — Render Shell access
unavailable under Free plan; must be confirmed in the deploy pipeline.

## Remaining operational activation prerequisites

1. Merge N4 branch → `main`; deploy API.
2. Apply migrations 0007–0009 (verify via `showmigrations`).
3. Configure env: `RESEND_API_KEY` (Sending scope), `RESEND_FROM_EMAIL`
   (verified domain), `CONSULTATION_NOTIFY_TO`, then
   `CONSULTATION_EMAIL_ENABLED=true` — supervised activation only.
4. Create Render Cron job: `python manage.py send_pending_notifications`
   (suggested 5-min cadence; `--batch-size` clamped 1–500, `--dry-run`
   supported). **Not yet created.**
5. Grant the three recovery permissions to authorised staff/groups.
6. Supervised end-to-end test enquiry before declaring live.
