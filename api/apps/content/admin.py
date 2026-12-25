from django.contrib import admin
from django.utils import timezone

from .models import (
    ConsultationNotification,
    ConsultationRequest,
    MediaAsset,
    Project,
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
