import re

from rest_framework import serializers

from .models import ClickCtaType, ClickLocale, WhatsAppClick

_SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
_SERVICE_RE = re.compile(r"^[a-z0-9_]+$")


def _validate_slug(value):
    if value and not _SLUG_RE.match(value):
        raise serializers.ValidationError("Invalid slug format.")
    return value


def _validate_service(value):
    if value and not _SERVICE_RE.match(value):
        raise serializers.ValidationError("Invalid service identifier.")
    return value


class WhatsAppClickSerializer(serializers.ModelSerializer):
    """Public click-event payload — analytics only, write-only fields.

    page_path must be a site-relative path ("/consultation"), never a
    full URL — arbitrary referrer/URL data is rejected.
    """

    project_slug = serializers.CharField(
        required=False, allow_blank=True, max_length=200
    )
    service_id = serializers.CharField(
        required=False, allow_blank=True, max_length=60
    )

    class Meta:
        model = WhatsAppClick
        fields = [
            "page_path",
            "locale",
            "cta_type",
            "project_slug",
            "service_id",
        ]

    def validate_page_path(self, value):
        value = value.strip()
        if (
            not value.startswith("/")
            or value.startswith("//")
            or "://" in value
            or len(value) > 200
            or any(c.isspace() for c in value)
        ):
            raise serializers.ValidationError(
                "page_path must be a site-relative path starting with '/'."
            )
        return value

    def validate_locale(self, value):
        if value not in ClickLocale.values:
            raise serializers.ValidationError("Unknown locale.")
        return value

    def validate_cta_type(self, value):
        if value not in ClickCtaType.values:
            raise serializers.ValidationError("Unknown CTA type.")
        return value

    def validate_project_slug(self, value):
        return _validate_slug(value)

    def validate_service_id(self, value):
        return _validate_service(value)
