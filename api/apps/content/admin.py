from django.contrib import admin

from .models import MediaAsset, Project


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
