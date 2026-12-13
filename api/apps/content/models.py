"""
Content models for the Kalakaar public site.

Contract mirror: web/src/types/api.ts. Keep field names and semantics in sync.
Content-integrity rules (AGENTS.md): no invented COA numbers, awards,
testimonials, budgets, timelines or execution claims. Renders/sketches are
never presented as built work — media_kind exists for exactly this reason.
"""

import uuid

from django.core.exceptions import ValidationError
from django.db import models


class LocalizedTextField(models.JSONField):
    """JSON object with mandatory `en` and `hi` (Hinglish, Roman script) strings."""

    def validate(self, value, model_instance):
        super().validate(value, model_instance)
        if not isinstance(value, dict):
            raise ValidationError("Localized text must be an object.")
        for key in ("en", "hi"):
            if not isinstance(value.get(key), str) or not value[key].strip():
                raise ValidationError(
                    f"Localized text requires a non-empty '{key}' string."
                )


class MediaKind(models.TextChoices):
    PHOTO = "photo", "Photo"
    RENDER = "render", "Render"
    SKETCH = "sketch", "Sketch"
    DRAWING = "drawing", "Drawing"


class PublicationStatus(models.TextChoices):
    DRAFT = "draft", "Draft"
    PUBLISHED = "published", "Published"
    ARCHIVED = "archived", "Archived"


class MediaAsset(models.Model):
    """A single image/asset with provenance and accessibility metadata."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    url = models.URLField(max_length=1000)
    media_kind = models.CharField(max_length=10, choices=MediaKind.choices)
    alt = LocalizedTextField()
    source = models.CharField(
        max_length=255,
        help_text="Origin of the asset (photographer, client, studio, generator).",
    )
    is_ai_generated = models.BooleanField(default=False)
    usage_rights = models.CharField(
        max_length=255,
        help_text="e.g. 'client supplied', 'studio owned', 'pending approval'.",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
        verbose_name = "media asset"
        verbose_name_plural = "media assets"

    def __str__(self):
        return f"{self.media_kind}: {self.url}"

    def clean(self):
        super().clean()
        # AI-generated visuals must never be presented as completed work.
        if self.is_ai_generated and self.media_kind == MediaKind.PHOTO:
            raise ValidationError(
                "AI-generated assets cannot be classified as photos of built work."
            )


class ProjectStatus(models.TextChoices):
    CONCEPT = "concept", "Concept"
    IN_PROGRESS = "in_progress", "In progress"
    COMPLETED = "completed", "Completed"
    ON_HOLD = "on_hold", "On hold"


class KalakaarRole(models.TextChoices):
    CONCEPT_DESIGN = "concept_design", "Concept design"
    DESIGN_DEVELOPMENT = "design_development", "Design development"
    EXECUTION = "execution", "Execution"
    CONSULTATION = "consultation", "Consultation"


class PublishedProjectManager(models.Manager):
    """Public APIs only ever expose published content."""

    def get_queryset(self):
        return (
            super()
            .get_queryset()
            .filter(publication_status=PublicationStatus.PUBLISHED)
        )


class Project(models.Model):
    objects = PublishedProjectManager()
    all_objects = models.Manager()

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    slug = models.SlugField(max_length=200, unique=True)
    title = LocalizedTextField()
    summary = LocalizedTextField()
    content_type = models.CharField(
        max_length=100,
        help_text="e.g. residential, commercial, hospitality — pending client taxonomy.",
    )
    category = models.CharField(
        max_length=100,
        blank=True,
        help_text="Free-form studio taxonomy until the client confirms categories.",
    )
    project_status = models.CharField(
        max_length=20, choices=ProjectStatus.choices, default=ProjectStatus.CONCEPT
    )
    kalakaar_role = models.CharField(
        max_length=30, choices=KalakaarRole.choices, default=KalakaarRole.CONCEPT_DESIGN
    )
    location = LocalizedTextField(null=True, blank=True)
    featured = models.BooleanField(default=False)
    cover_image = models.ForeignKey(
        MediaAsset,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="cover_for_projects",
    )
    gallery = models.ManyToManyField(
        MediaAsset, blank=True, related_name="project_galleries"
    )
    publication_status = models.CharField(
        max_length=10,
        choices=PublicationStatus.choices,
        default=PublicationStatus.DRAFT,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-featured", "-created_at"]
        verbose_name = "project"
        verbose_name_plural = "projects"

    def __str__(self):
        return self.slug

    @property
    def is_published(self):
        return self.publication_status == PublicationStatus.PUBLISHED
