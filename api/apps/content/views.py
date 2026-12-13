import django_filters
from rest_framework import viewsets

from .models import Project
from .serializers import ProjectSerializer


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
