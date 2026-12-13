from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .serializers import WhatsAppClickSerializer


class WhatsAppClickView(APIView):
    """POST /api/v1/whatsapp/clicks/ — record a WhatsApp CTA click.

    Anonymous analytics intake. A click means only that the CTA was
    clicked — it is NOT an enquiry, a conversation or a lead. Returns a
    minimal receipt and stores no PII.
    """

    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "whatsapp_click"

    def post(self, request):
        serializer = WhatsAppClickSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"status": "recorded"}, status=status.HTTP_201_CREATED)
