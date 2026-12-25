from django.contrib import admin
from django.core.exceptions import PermissionDenied
from django.shortcuts import redirect, render
from django.urls import path, reverse
from django.utils import timezone

from . import recovery
from .forms import NotificationRecoveryForm
from .models import (
    ConsultationNotification,
    ConsultationRequest,
    MediaAsset,
    NotificationRequeueAudit,
    Project,
    RequeueAction,
)


class GalleryInline(admin.TabularInline):
    model = Project.gallery.through
    extra = 0
    verbose_name = "gallery item"
    verbose_name_plural = "gallery items"


@admin.register(MediaAsset)
class MediaAssetAdmin(admin.ModelAdmin):
    list_display = ("media_kind", "source", "is_ai_generated", "usage_rights")
    list_filter = ("media_kind", "is_ai_generated")
    search_fields = ("url", "source")


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = (
        "slug",
        "project_status",
        "kalakaar_role",
        "publication_status",
        "featured",
    )
    list_filter = ("publication_status", "project_status", "kalakaar_role", "featured")
    search_fields = ("slug", "content_type", "category")
    inlines = [GalleryInline]
    readonly_fields = ("id", "created_at", "updated_at")


class ConsultationNotificationInline(admin.TabularInline):
    """Read-only outbox status — staff can see whether the studio alert
    was sent without exposing delivery internals for editing."""

    model = ConsultationNotification
    extra = 0
    can_delete = False
    fields = (
        "notification_type",
        "status",
        "attempt_count",
        "next_attempt_at",
        "last_attempted_at",
        "sent_at",
        "last_error_code",
    )
    readonly_fields = fields
    verbose_name = "notification"
    verbose_name_plural = "notifications"


@admin.register(ConsultationRequest)
class ConsultationRequestAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "phone",
        "project_type",
        "status",
        "assigned_to",
        "follow_up_at",
        "created_at",
    )
    list_editable = ("status",)
    list_filter = (
        "status",
        "project_type",
        "project_stage",
        ("created_at", admin.DateFieldListFilter),
    )
    search_fields = ("name", "phone", "email", "project_location")
    date_hierarchy = "created_at"
    raw_id_fields = ("assigned_to",)
    readonly_fields = (
        "id",
        "client_request_id",
        "created_at",
        "updated_at",
    )
    actions = ["mark_contacted", "mark_closed"]
    inlines = [ConsultationNotificationInline]
    fieldsets = (
        (
            "Enquiry",
            {
                "fields": (
                    "name",
                    "phone",
                    "email",
                    "project_type",
                    "project_location",
                    "project_area",
                    "project_stage",
                    "message",
                    "locale",
                    "source",
                )
            },
        ),
        (
            "Lead management",
            {
                "fields": (
                    "status",
                    "assigned_to",
                    "follow_up_at",
                    "internal_notes",
                )
            },
        ),
        (
            "System",
            {
                "fields": (
                    "id",
                    "client_request_id",
                    "created_at",
                    "updated_at",
                ),
                "classes": ("collapse",),
            },
        ),
    )

    @admin.action(description="Mark selected as contacted")
    def mark_contacted(self, request, queryset):
        updated = queryset.exclude(status="contacted").update(
            status="contacted", updated_at=timezone.now()
        )
        self.message_user(request, f"{updated} request(s) marked as contacted.")

    @admin.action(description="Mark selected as closed")
    def mark_closed(self, request, queryset):
        updated = queryset.exclude(status="closed").update(
            status="closed", updated_at=timezone.now()
        )
        self.message_user(request, f"{updated} request(s) marked as closed.")


# ---------------------------------------------------------------------------
# N4.3 — audited notification recovery
# ---------------------------------------------------------------------------

_NOTIFICATION_FIELDS = [
    f.name for f in ConsultationNotification._meta.fields
]


@admin.register(ConsultationNotification)
class ConsultationNotificationAdmin(admin.ModelAdmin):
    """Read-only outbox browser + gated recovery actions.

    View permission shows status; the three recovery permissions are
    separate and each gates its own admin view and service call.
    """

    list_display = (
        "pk",
        "consultation_ref",
        "notification_type",
        "generation",
        "status",
        "attempt_count",
        "last_attempted_at",
        "next_attempt_at",
        "provider_email_id",
        "had_ambiguous_attempt",
        "terminal_reason",
    )
    list_filter = (
        "status",
        "notification_type",
        "last_error_code",
        "had_ambiguous_attempt",
    )
    search_fields = (
        "id",
        "provider_email_id",
        "consultation__id",
        "consultation__client_request_id",
    )
    readonly_fields = _NOTIFICATION_FIELDS
    date_hierarchy = "created_at"
    list_select_related = ("consultation",)
    actions = ["go_requeue", "go_supersede", "go_mark_accepted"]

    # -- read-only enforcement -------------------------------------------
    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    # -- changelist helpers ----------------------------------------------
    def consultation_ref(self, obj):
        ref = obj.consultation.client_request_id or obj.consultation_id
        return str(ref)[:8]

    consultation_ref.short_description = "consultation"

    def get_actions(self, request):
        actions = super().get_actions(request)
        perm_map = {
            "go_requeue": "content.can_requeue_notification",
            "go_supersede": "content.can_supersede_notification",
            "go_mark_accepted": "content.can_mark_notification_accepted",
        }
        for name, perm in perm_map.items():
            if name in actions and not request.user.has_perm(perm):
                del actions[name]
        return actions

    def _redirect_to_recovery(self, request, view_name, perm, queryset):
        if not request.user.has_perm(perm):
            raise PermissionDenied
        ids = ",".join(
            str(pk)
            for pk in queryset.values_list("pk", flat=True)[
                : recovery.BULK_ACTION_LIMIT + 1
            ]
        )
        url = reverse(
            f"admin:content_consultationnotification_{view_name}"
        )
        return redirect(f"{url}?ids={ids}")

    @admin.action(description="Requeue selected notifications…")
    def go_requeue(self, request, queryset):
        return self._redirect_to_recovery(
            request,
            "requeue",
            "content.can_requeue_notification",
            queryset,
        )

    @admin.action(description="Supersede selected notifications…")
    def go_supersede(self, request, queryset):
        return self._redirect_to_recovery(
            request,
            "supersede",
            "content.can_supersede_notification",
            queryset,
        )

    @admin.action(description="Mark selected as provider-accepted…")
    def go_mark_accepted(self, request, queryset):
        return self._redirect_to_recovery(
            request,
            "mark_accepted",
            "content.can_mark_notification_accepted",
            queryset,
        )

    # -- custom recovery views --------------------------------------------
    _RECOVERY_VIEWS = {
        "requeue": {
            "perm": "content.can_requeue_notification",
            "label": "Requeue notifications",
            "help": (
                "Returns failed/review notifications to pending with the "
                "same payload and idempotency key. Requires an operator "
                "reason and, where ambiguity exists, verified "
                "non-acceptance by the provider."
            ),
            "action": RequeueAction.REQUEUE,
        },
        "supersede": {
            "perm": "content.can_supersede_notification",
            "label": "Supersede notifications",
            "help": (
                "Retires review/payload_changed notifications and creates "
                "the next generation with a new idempotency key. The "
                "predecessor history is preserved."
            ),
            "action": RequeueAction.SUPERSEDE,
        },
        "mark_accepted": {
            "perm": "content.can_mark_notification_accepted",
            "label": "Mark notifications as provider-accepted",
            "help": (
                "Records verified provider API acceptance (status → sent, "
                "sent_at set). API acceptance is NOT confirmed inbox "
                "delivery. Does not count against the recovery limit."
            ),
            "action": RequeueAction.MARK_ACCEPTED,
        },
    }

    def get_urls(self):
        urls = super().get_urls()
        custom = [
            path(
                f"{name}/",
                self.admin_site.admin_view(
                    self._make_recovery_view(name)
                ),
                name=f"content_consultationnotification_{name}",
            )
            for name in self._RECOVERY_VIEWS
        ]
        return custom + urls

    def _make_recovery_view(self, view_name):
        cfg = self._RECOVERY_VIEWS[view_name]

        def view(request):
            if not request.user.has_perm(cfg["perm"]):
                raise PermissionDenied

            if request.method == "GET":
                raw = request.GET.get("ids", "")
                ids = [i for i in raw.split(",") if i]
            else:
                ids = request.POST.getlist("notification_ids")

            if len(ids) > recovery.BULK_ACTION_LIMIT:
                self.message_user(
                    request,
                    "Select at most "
                    f"{recovery.BULK_ACTION_LIMIT} notifications per "
                    "recovery action.",
                    level="error",
                )
                return redirect(
                    "admin:content_consultationnotification_changelist"
                )

            rows = list(
                ConsultationNotification.objects.filter(pk__in=ids)
                .select_related("consultation")
                .order_by("created_at")
            )
            form = NotificationRecoveryForm(
                request.POST if request.method == "POST" else None
            )

            if request.method == "POST" and form.is_valid():
                cd = form.cleaned_data
                action = cfg["action"]
                needs_verification = any(
                    r.had_ambiguous_attempt for r in rows
                )
                needs_root_cause = (
                    action == RequeueAction.REQUEUE
                    and any(
                        r.last_error_code in recovery.ROOT_CAUSE_CODES
                        for r in rows
                    )
                )
                needs_ceiling_ack = (
                    action == RequeueAction.REQUEUE
                    and any(recovery.beyond_retry_ceiling(r) for r in rows)
                )
                if needs_verification and not cd["verification_outcome"]:
                    form.add_error(
                        "verification_outcome",
                        "Required: selected notifications have ambiguous "
                        "attempt history.",
                    )
                if needs_root_cause and not cd["root_cause_fixed"]:
                    form.add_error(
                        "root_cause_fixed",
                        "Required: confirm the root cause is fixed.",
                    )
                if needs_ceiling_ack and not cd[
                    "acknowledge_beyond_retry_ceiling"
                ]:
                    form.add_error(
                        "acknowledge_beyond_retry_ceiling",
                        "Required: one or more selected notifications "
                        "exhausted the automatic retry ceiling — "
                        "acknowledging authorizes an additional provider "
                        "attempt.",
                    )
                if (
                    action == RequeueAction.MARK_ACCEPTED
                    and not cd["verification_evidence"].strip()
                ):
                    form.add_error(
                        "verification_evidence",
                        "Required: evidence reference (e.g. Resend email "
                        "ID).",
                    )

                # add_error() invalidates the form — only run the batch
                # when it is still valid after selection-dependent checks.
                if form.is_valid():
                    report = recovery.run_recovery_batch(
                        action,
                        [r.pk for r in rows],
                        actor=request.user,
                        operator_reason=cd["operator_reason"],
                        verification_outcome=cd["verification_outcome"],
                        verification_evidence=cd["verification_evidence"],
                        root_cause_fixed=cd["root_cause_fixed"],
                        acknowledge_beyond_retry_ceiling=cd[
                            "acknowledge_beyond_retry_ceiling"
                        ],
                        provider_email_id=cd["provider_email_id"],
                    )
                    for res in report.results:
                        short = str(res.notification_id)[:8]
                        if res.ok:
                            self.message_user(
                                request,
                                f"{res.action}: {short} → "
                                f"{res.new_status} (audited).",
                                level="success",
                            )
                        else:
                            self.message_user(
                                request,
                                f"{res.action}: {short} skipped — "
                                f"{res.reason}.",
                                level="warning",
                            )
                    return redirect(
                        "admin:content_consultationnotification_changelist"
                    )

            context = {
                **self.admin_site.each_context(request),
                "title": cfg["label"],
                "action_label": cfg["label"],
                "action_help": cfg["help"],
                "form": form,
                "notification_ids": [str(r.pk) for r in rows],
                "rows": rows,
                "opts": self.model._meta,
            }
            return render(
                request,
                "admin/content/notification_recovery.html",
                context,
            )

        return view


@admin.register(NotificationRequeueAudit)
class NotificationRequeueAuditAdmin(admin.ModelAdmin):
    """Immutable audit trail — visible but never editable."""

    list_display = (
        "acted_at",
        "action",
        "actor",
        "notification",
        "previous_status",
        "new_status",
        "verification_outcome",
        "generation_at_action",
    )
    list_filter = ("action", "verification_outcome", "acted_at")
    search_fields = (
        "operator_reason",
        "verification_evidence",
        "notification__id",
        "actor__username",
    )
    readonly_fields = [
        f.name for f in NotificationRequeueAudit._meta.fields
    ]
    date_hierarchy = "acted_at"

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
