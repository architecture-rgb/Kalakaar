"""Mock WhatsApp provider — no network calls, no real delivery.

Used until the studio completes Meta Business verification and real
Cloud API credentials exist. Every result is explicitly `simulated` and
`delivered=False` so nothing downstream can mistake it for a real send.
"""

import hashlib

from .base import MessageResult, WhatsAppProvider


class MockWhatsAppProvider(WhatsAppProvider):
    name = "mock"

    def send_text_message(self, to: str, text: str) -> MessageResult:
        # Deterministic pseudo-reference so logs/tests can correlate a
        # simulated send without storing message content.
        ref = hashlib.sha256(f"{to}:{text}".encode()).hexdigest()[:12]
        return MessageResult(
            status="simulated",
            delivered=False,
            detail=f"mock send ref={ref} (no message was sent)",
        )
