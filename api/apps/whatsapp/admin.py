from django.contrib import admin

from .models import WhatsAppClick


@admin.register(WhatsAppClick)
class WhatsAppClickAdmin(admin.ModelAdmin):
    """Read-only event log — clicks are facts, not editable records."""

    list_display = (
        "created_at",
        "cta_type",
        "page_path",
        "locale",
        "project_slug",
        "service_id",
    )
    list_filter = (
        "cta_type",
        "locale",
        ("created_at", admin.DateFieldListFilter),
    )
    search_fields = ("page_path", "project_slug", "service_id")
    date_hierarchy = "created_at"
    readonly_fields = (
        "id",
        "created_at",
        "page_path",
        "locale",
        "cta_type",
        "project_slug",
        "service_id",
    )

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
