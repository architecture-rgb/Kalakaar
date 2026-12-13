from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ConsultationRequestView, ProjectViewSet

app_name = "content"

router = DefaultRouter()
router.register(r"projects", ProjectViewSet, basename="project")

urlpatterns = [
    path("", include(router.urls)),
    path(
        "consultations/",
        ConsultationRequestView.as_view(),
        name="consultation-create",
    ),
]
