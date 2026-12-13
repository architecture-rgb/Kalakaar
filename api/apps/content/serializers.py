from rest_framework import serializers

from .models import LocalizedTextField, MediaAsset, Project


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
