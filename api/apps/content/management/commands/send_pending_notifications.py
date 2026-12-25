"""Dispatch due consultation notification outbox rows.

Usage:
    python manage.py send_pending_notifications [--batch-size N] [--dry-run]

Schedule via Render Cron Job (e.g. every 5 minutes). Output contains
counts and notification UUIDs only — never customer PII.
"""

from django.core.management.base import BaseCommand

from apps.content.dispatch import dispatch_due_notifications


class Command(BaseCommand):
    help = "Send pending consultation studio-alert notifications (outbox)."

    def add_arguments(self, parser):
        parser.add_argument(
            "--batch-size",
            type=int,
            default=25,
            help="Max notifications to claim this run (default 25).",
        )
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Count due notifications without claiming or sending.",
        )

    def handle(self, *args, **options):
        batch_size = max(1, min(options["batch_size"], 500))
        stats = dispatch_due_notifications(
            batch_size=batch_size,
            dry_run=options["dry_run"],
        )
        if stats.disabled:
            self.stdout.write("Email delivery disabled — nothing to do.")
            return
        if stats.dry_run:
            self.stdout.write(f"Dry run: {stats.due} notification(s) due.")
            return
        self.stdout.write(
            "claimed={claimed} sent={sent} retried={retried} "
            "failed={failed} review={review} lost_claim={lost} due={due}".format(
                claimed=stats.claimed,
                sent=stats.sent,
                retried=stats.retried,
                failed=stats.failed,
                review=stats.review,
                lost=stats.lost_claim,
                due=stats.due,
            )
        )
        for detail in stats.details:
            self.stdout.write(
                f"  {detail['id']} -> {detail['outcome']}"
                + (f" ({detail['code']})" if detail.get("code") else "")
            )
