"""
WhatsApp click-event tracking.

A WhatsAppClick records ONLY that a visitor clicked a WhatsApp CTA.
It is not a message, not a conversation, not an enquiry and not a lead —
per docs/BLUEPRINT.md §6 a click is logged as a click, never as an enquiry.

Deliberately stores no message content, no visitor phone numbers, no
business numbers and no IP addresses — page path, locale, CTA type and
the optional project/service context are sufficient for basic analytics.
"""

import uuid

from django.db import models


class ClickLocale(models.TextChoices):
    EN = "en", "English"
    HI = "hi", "Hinglish"


class ClickCtaType(models.TextChoices):
    GENERAL = "general", "General"
    PROJECT = "project", "Project"
    SERVICE = "service", "Service"
    CONSULTATION = "consultation", "Consultation"
    CONTACT = "contact", "Contact"


class WhatsAppClick(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    # Locale-stripped site path, e.g. "/projects/aranya-courtyard-house".
    # Bounded length; never a full URL or referrer.
    page_path = models.CharField(max_length=200)
    locale = models.CharField(max_length=5, choices=ClickLocale.choices)
    cta_type = models.CharField(max_length=20, choices=ClickCtaType.choices)
    project_slug = models.SlugField(max_length=200, blank=True)
    service_id = models.SlugField(max_length=60, blank=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "WhatsApp click"
        verbose_name_plural = "WhatsApp clicks"
        indexes = [
            models.Index(fields=["cta_type", "created_at"]),
            models.Index(fields=["locale", "created_at"]),
            models.Index(fields=["project_slug", "created_at"]),
        ]

    def __str__(self):
        return f"{self.cta_type} click on {self.page_path} ({self.created_at:%Y-%m-%d})"
