"""
Content models for the Kalakaar public site.

Contract mirror: web/src/types/api.ts. Keep field names and semantics in sync.
Content-integrity rules (AGENTS.md): no invented COA numbers, awards,
testimonials, budgets, timelines or execution claims. Renders/sketches are
never presented as built work — media_kind exists for exactly this reason.
"""

import uuid

from django.conf import settings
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


class ConsultationProjectType(models.TextChoices):
    NEW_RESIDENTIAL = "new_residential", "New residential architecture"
    INTERIOR = "interior", "Interior design"
    TURNKEY = "turnkey", "Turnkey project"
    RENOVATION = "renovation", "Renovation"
    VISUALIZATION = "visualization", "3D visualization"
    GENERAL = "general", "General consultation"
    OTHER = "other", "Other"


class ConsultationStage(models.TextChoices):
    EXPLORING = "exploring", "Exploring an idea"
    PLANNING = "planning", "Planning stage"
    DESIGN_AVAILABLE = "design_available", "Design already available"
    CONSTRUCTION = "construction", "Construction underway"
    RENOVATION = "renovation", "Renovation required"
    UNSURE = "unsure", "Not sure yet"


class ConsultationStatus(models.TextChoices):
    NEW = "new", "New"
    CONTACTED = "contacted", "Contacted"
    CLOSED = "closed", "Closed"


class ConsultationRequest(models.Model):
    """A prospective-client enquiry submitted from /consultation.

    Stores only what the visitor chose to share. Phone numbers are
    never logged; staff see them in Django admin only.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=120)
    phone = models.CharField(max_length=32)
    email = models.EmailField(max_length=254, blank=True)
    project_type = models.CharField(
        max_length=30, choices=ConsultationProjectType.choices
    )
    project_location = models.CharField(max_length=120, blank=True)
    project_area = models.CharField(max_length=60, blank=True)
    project_stage = models.CharField(
        max_length=30, choices=ConsultationStage.choices, blank=True
    )
    message = models.TextField(max_length=2000, blank=True)
    locale = models.CharField(max_length=5, blank=True)
    # Client-generated idempotency key (UUID) for safe retries when the
    # backend is cold-starting or the network drops mid-submit. NULL for
    # older clients/records — uniqueness is only enforced when present.
    client_request_id = models.UUIDField(
        null=True,
        blank=True,
        unique=True,
        help_text="Client-supplied idempotency key; retries reuse it.",
    )
    status = models.CharField(
        max_length=15,
        choices=ConsultationStatus.choices,
        default=ConsultationStatus.NEW,
        db_index=True,
    )
    # Internal lead-management fields — staff-only (admin), never exposed
    # by the public serializer.
    internal_notes = models.TextField(
        blank=True,
        help_text="Private staff notes. Never shown to the enquirer.",
    )
    follow_up_at = models.DateTimeField(
        null=True,
        blank=True,
        db_index=True,
        help_text="When the studio should follow up with this enquirer.",
    )
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="assigned_consultations",
    )
    source = models.CharField(
        max_length=60,
        blank=True,
        default="consultation_page",
        help_text="Which surface produced the enquiry (e.g. consultation_page).",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "consultation request"
        verbose_name_plural = "consultation requests"

    def __str__(self):
        return f"{self.name} — {self.project_type} ({self.created_at:%Y-%m-%d})"


class NotificationStatus(models.TextChoices):
    PENDING = "pending", "Pending"
    PROCESSING = "processing", "Processing"
    SENT = "sent", "Sent"
    FAILED = "failed", "Failed"
    REVIEW = "review", "Manual review"


class NotificationType(models.TextChoices):
    STUDIO_ALERT = "studio_alert", "Studio alert"


class ConsultationNotification(models.Model):
    """Transactional outbox row for enquiry notifications.

    Written in the SAME database transaction as the ConsultationRequest,
    so a persisted enquiry can never lack its notification intent and a
    rolled-back enquiry never leaves an orphan notification. Delivery is
    a separate concern handled by a later stage — this row only records
    that a notification is owed. It deliberately stores no enquiry PII;
    the linked consultation holds the data.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    consultation = models.ForeignKey(
        ConsultationRequest,
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    notification_type = models.CharField(
        max_length=30,
        choices=NotificationType.choices,
        default=NotificationType.STUDIO_ALERT,
    )
    status = models.CharField(
        max_length=15,
        choices=NotificationStatus.choices,
        default=NotificationStatus.PENDING,
        db_index=True,
    )
    attempt_count = models.PositiveIntegerField(default=0)
    # NULL means "due immediately"; the dispatcher treats null as now.
    next_attempt_at = models.DateTimeField(null=True, blank=True)
    last_attempted_at = models.DateTimeField(null=True, blank=True)
    sent_at = models.DateTimeField(null=True, blank=True)
    # Bounded: provider errors must never become a PII store.
    last_error = models.CharField(max_length=500, blank=True)
    # Machine-readable outcome code (e.g. "rate_limited",
    # "payload_changed") — safe for admin display, never PII.
    last_error_code = models.CharField(max_length=50, blank=True)
    # SHA-256 of the deterministic send payload, captured at first
    # attempt. A later mismatch means the enquiry data changed after
    # sending began — the dispatcher stops and flags for review rather
    # than silently sending a different payload under the same
    # Resend idempotency key.
    payload_fingerprint = models.CharField(max_length=64, blank=True)
    # Dispatcher lease: while status=processing this is the reclaim
    # deadline. Comfortably longer than the provider timeout so an
    # in-flight send is never reclaimed early; expiry means the
    # dispatcher crashed and the row is eligible for recovery.
    lease_expires_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["created_at"]
        verbose_name = "consultation notification"
        verbose_name_plural = "consultation notifications"
        constraints = [
            models.UniqueConstraint(
                fields=["consultation", "notification_type"],
                name="uniq_notification_per_consultation_type",
            )
        ]
        indexes = [
            models.Index(
                fields=["status", "next_attempt_at"],
                name="notif_status_next_attempt_idx",
            )
        ]

    def __str__(self):
        return f"{self.notification_type} → {self.consultation_id} ({self.status})"
