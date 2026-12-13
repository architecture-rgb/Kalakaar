import re

from rest_framework import serializers

from .models import (
    ConsultationProjectType,
    ConsultationRequest,
    ConsultationStage,
    LocalizedTextField,
    MediaAsset,
    Project,
)


def validate_localized_text(value):
    """Shared rule: {en: str, hi: str} with both non-empty."""
    if not isinstance(value, dict):
        raise serializers.ValidationError("Must be an object with 'en' and 'hi'.")
    for key in ("en", "hi"):
        if not isinstance(value.get(key), str) or not value[key].strip():
            raise serializers.ValidationError(
                f"Missing or empty '{key}' translation."
            )
    return value


class LocalizedTextSerializer(serializers.Serializer):
    en = serializers.CharField()
    hi = serializers.CharField()


class MediaAssetSerializer(serializers.ModelSerializer):
    class Meta:
        model = MediaAsset
        fields = [
            "id",
            "url",
            "media_kind",
            "alt",
            "source",
            "is_ai_generated",
            "usage_rights",
        ]
        read_only_fields = fields

    def validate_alt(self, value):
        return validate_localized_text(value)


class ProjectSerializer(serializers.ModelSerializer):
    title = serializers.JSONField()
    summary = serializers.JSONField()
    location = serializers.JSONField(allow_null=True)
    cover_image = MediaAssetSerializer(read_only=True)
    gallery = MediaAssetSerializer(many=True, read_only=True)

    class Meta:
        model = Project
        fields = [
            "id",
            "slug",
            "title",
            "summary",
            "content_type",
            "category",
            "project_status",
            "kalakaar_role",
            "location",
            "featured",
            "cover_image",
            "gallery",
            "publication_status",
        ]
        read_only_fields = fields

    def validate_title(self, value):
        return validate_localized_text(value)

    def validate_summary(self, value):
        return validate_localized_text(value)

    def validate_location(self, value):
        if value is None:
            return value
        return validate_localized_text(value)


PHONE_RE = re.compile(r"^[+()\-.\s\d]{7,20}$")


class ConsultationRequestSerializer(serializers.ModelSerializer):
    """Public enquiry payload — write-only; nothing is echoed back."""

    # Honeypot: real users never see/fill this; bots that do are dropped
    # silently by the view (still returns 201 so the bot learns nothing).
    website = serializers.CharField(required=False, allow_blank=True, write_only=True)
    # Optional client-generated idempotency key. Malformed values are
    # rejected by DRF's UUIDField with the standard 400 response.
    client_request_id = serializers.UUIDField(
        required=False, allow_null=True
    )

    class Meta:
        model = ConsultationRequest
        fields = [
            "name",
            "phone",
            "email",
            "project_type",
            "project_location",
            "project_area",
            "project_stage",
            "message",
            "locale",
            "website",
            "client_request_id",
        ]
        extra_kwargs = {
            "email": {"required": False, "allow_blank": True},
            "project_location": {"required": False, "allow_blank": True},
            "project_area": {"required": False, "allow_blank": True},
            "project_stage": {"required": False, "allow_blank": True},
            "message": {"required": False, "allow_blank": True},
            "locale": {"required": False, "allow_blank": True, "max_length": 5},
        }

    def create(self, validated_data):
        # Honeypot is transport-only — never persisted.
        validated_data.pop("website", None)
        return super().create(validated_data)

    def validate_name(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("Name is too short.")
        return value

    def validate_phone(self, value):
        value = value.strip()
        if not PHONE_RE.match(value) or sum(c.isdigit() for c in value) < 7:
            raise serializers.ValidationError("Enter a valid phone number.")
        return value

    def validate_project_type(self, value):
        if value not in ConsultationProjectType.values:
            raise serializers.ValidationError("Unknown project type.")
        return value

    def validate_project_stage(self, value):
        if value and value not in ConsultationStage.values:
            raise serializers.ValidationError("Unknown project stage.")
        return value

    def validate_locale(self, value):
        if value and value not in ("en", "hi"):
            raise serializers.ValidationError("Unknown locale.")
        return value
