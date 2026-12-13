from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", include("apps.core.urls", namespace="core")),
    path("api/v1/", include("apps.content.urls", namespace="content")),
    path("api/v1/", include("apps.whatsapp.urls", namespace="whatsapp")),
]
