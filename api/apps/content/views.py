import uuid

import django_filters
from django.db import IntegrityError, transaction
from rest_framework import status, viewsets
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .models import ConsultationRequest, Project
from .serializers import ConsultationRequestSerializer, ProjectSerializer


class ProjectFilter(django_filters.FilterSet):
    content_type = django_filters.CharFilter(field_name="content_type")
    category = django_filters.CharFilter(field_name="category")
    project_status = django_filters.CharFilter(field_name="project_status")
    kalakaar_role = django_filters.CharFilter(field_name="kalakaar_role")
    featured = django_filters.BooleanFilter(field_name="featured")

    class Meta:
        model = Project
        fields = [
            "content_type",
            "category",
            "project_status",
            "kalakaar_role",
            "featured",
        ]


class ProjectViewSet(viewsets.ReadOnlyModelViewSet):
    """Public read-only access to published projects only."""

    serializer_class = ProjectSerializer
    queryset = Project.objects.all()
    filterset_class = ProjectFilter
    lookup_field = "slug"
    # Scalar fields only — never gallery (M2M join duplicates rows),
    # JSONFields (title/summary/location have no ordering meaning), or
    # internal fields. Anything else is ignored and falls back to the
    # model's default ordering.
    ordering_fields = ["featured", "created_at", "slug"]


class ConsultationRequestView(APIView):
    """POST /api/v1/consultations/ — public enquiry intake.

    Anonymous, rate-limited, validated server-side. Responds with a
    minimal receipt — the submitted personal data is never echoed back.
    A filled honeypot (`website`) returns the same 201 without saving.

    Idempotency: clients may send `client_request_id` (UUID). The first
    request persists the enquiry; replays of the same key return the
    identical receipt without creating a row — safe against lost
    responses, retries and cold starts. Requests without a key behave
    exactly as before.
    """

    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "consultation"

    @staticmethod
    def _persisted_key(request):
        """Return the request's client_request_id if it is a valid UUID
        that already exists in the database, else None."""
        try:
            data = request.data
        except Exception:
            return None
        raw = data.get("client_request_id") if hasattr(data, "get") else None
        if not raw:
            return None
        try:
            key = uuid.UUID(str(raw))
        except (ValueError, AttributeError, TypeError):
            return None
        if ConsultationRequest.objects.filter(
            client_request_id=key
        ).exists():
            return key
        return None

    def check_throttles(self, request):
        # Replays of an already-persisted key cannot create data, so they
        # are exempt from the rate limit — a lost response must never
        # strand a real enquiry behind a 429. New keys and keyless
        # requests still consume the scoped throttle normally.
        if self._persisted_key(request) is not None:
            return
        super().check_throttles(request)

    def post(self, request):
        serializer = ConsultationRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if serializer.validated_data.get("website"):
            return Response({"status": "received"}, status=status.HTTP_201_CREATED)

        client_request_id = serializer.validated_data.get("client_request_id")
        if client_request_id:
            existing = ConsultationRequest.objects.filter(
                client_request_id=client_request_id
            ).first()
            if existing is None:
                try:
                    # atomic() makes the commit boundary explicit: the
                    # receipt below is only sent after this block exits
                    # successfully, i.e. after the row is committed.
                    with transaction.atomic():
                        serializer.save()
                except IntegrityError:
                    # Lost a concurrent-insert race on the unique key.
                    # Safe only if the winning row actually exists.
                    if not ConsultationRequest.objects.filter(
                        client_request_id=client_request_id
                    ).exists():
                        raise
            # Created, found, or recovered from a race — identical
            # minimal receipt either way; no PII is echoed.
            return Response({"status": "received"}, status=status.HTTP_201_CREATED)

        serializer.save()
        return Response({"status": "received"}, status=status.HTTP_201_CREATED)
