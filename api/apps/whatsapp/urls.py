from django.urls import path

from .views import WhatsAppClickView

app_name = "whatsapp"

urlpatterns = [
    path("whatsapp/clicks/", WhatsAppClickView.as_view(), name="click-create"),
]
