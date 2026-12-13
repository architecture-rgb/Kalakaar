"""WhatsApp service layer — provider selection and send entry point.

Provider is chosen by the WHATSAPP_PROVIDER setting (default "mock").
Click tracking does NOT go through here: a click is an analytics event,
not a message.
"""

from django.conf import settings

from .providers import MessageResult, MockWhatsAppProvider, WhatsAppProvider

_PROVIDERS: dict[str, type[WhatsAppProvider]] = {
    "mock": MockWhatsAppProvider,
}


def get_provider() -> WhatsAppProvider:
    name = getattr(settings, "WHATSAPP_PROVIDER", "mock")
    provider_cls = _PROVIDERS.get(name)
    if provider_cls is None:
        raise ValueError(f"Unknown WHATSAPP_PROVIDER: {name!r}")
    return provider_cls()


def send_text_message(to: str, text: str) -> MessageResult:
    """Route a prefilled message through the configured provider."""
    return get_provider().send_text_message(to, text)
