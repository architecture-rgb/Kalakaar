"""Provider contract for WhatsApp messaging.

The interface is deliberately small so a future official WhatsApp Business
Platform (Cloud API) provider can slot in without touching callers.
Providers NEVER send through unofficial automation — only official APIs.
"""

from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass(frozen=True)
class MessageResult:
    """Outcome of a send attempt.

    `status` is one of:
      - "sent"       — provider confirmed delivery to the official API.
      - "simulated"  — mock provider; nothing left the process.
      - "failed"     — provider attempted and failed.
    `delivered` is only True for a real confirmed send — a mock result
    must never claim delivery.
    """

    status: str
    delivered: bool
    detail: str = ""


class WhatsAppProvider(ABC):
    """Abstract WhatsApp provider."""

    name: str = "abstract"

    @abstractmethod
    def send_text_message(self, to: str, text: str) -> MessageResult:
        """Send a prefilled text message to `to` (E.164 digits).

        Implementations must be honest about simulation: a mock returns
        status="simulated", delivered=False.
        """
        raise NotImplementedError
