"""
Django settings for the Kalakaar Design Studios API.

Configuration is environment-driven via api/.env (see .env.example).
PostgreSQL is the intended production database; SQLite is only used
when DATABASE_URL explicitly points at it (e.g. for local test runs).
"""

from pathlib import Path

import environ
from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent

# Insecure key shipped for local development only. Production (DEBUG=False)
# refuses to boot with it — see the guard below.
DEV_SECRET_KEY = "django-insecure-dev-only-change-me"

env = environ.Env(
    DJANGO_DEBUG=(bool, False),
    DJANGO_ALLOWED_HOSTS=(list, ["localhost", "127.0.0.1"]),
    CORS_ALLOWED_ORIGINS=(list, ["http://localhost:3000"]),
)

environ.Env.read_env(BASE_DIR / ".env")

SECRET_KEY = env("DJANGO_SECRET_KEY", default=DEV_SECRET_KEY)
DEBUG = env("DJANGO_DEBUG")
ALLOWED_HOSTS = env("DJANGO_ALLOWED_HOSTS")

if not DEBUG:
    # Production must never run with the dev secret, a wildcard host, or
    # an empty host allowlist.
    if SECRET_KEY == DEV_SECRET_KEY:
        raise ImproperlyConfigured(
            "DJANGO_SECRET_KEY is still the insecure development default. "
            "Set a real secret when DJANGO_DEBUG=false."
        )
    if not ALLOWED_HOSTS or "*" in ALLOWED_HOSTS:
        raise ImproperlyConfigured(
            "DJANGO_ALLOWED_HOSTS must list explicit hostnames "
            "(no wildcard) when DJANGO_DEBUG=false."
        )

# Application definition

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    # Third-party
    "corsheaders",
    "rest_framework",
    "django_filters",
    # Local
    "apps.core",
    "apps.content",
    "apps.whatsapp",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    # WhiteNoise serves collected static files (Django admin assets) in
    # production; it is a no-op passthrough in development.
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

# Database — environment-driven. PostgreSQL is the production target.
# DATABASE_URL wins; otherwise discrete POSTGRES_* variables are used.
# SQLite is only reachable by explicitly setting DATABASE_URL=sqlite:///...
# (intended for local test runs, never production).

DATABASE_URL = env("DATABASE_URL", default=None)

if DATABASE_URL:
    DATABASES = {"default": env.db("DATABASE_URL")}
elif env("POSTGRES_DB", default=None):
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": env("POSTGRES_DB"),
            "USER": env("POSTGRES_USER", default="kalakaar"),
            "PASSWORD": env("POSTGRES_PASSWORD", default=""),
            "HOST": env("POSTGRES_HOST", default="localhost"),
            "PORT": env("POSTGRES_PORT", default="5432"),
        }
    }
else:
    raise ImproperlyConfigured(
        "No database configured. Set DATABASE_URL (e.g. "
        "postgresql://user:pass@host:5432/kalakaar?sslmode=require) or "
        "POSTGRES_DB plus POSTGRES_USER/POSTGRES_PASSWORD in api/.env. "
        "See api/.env.example."
    )

# Connection behaviour for serverless-style Postgres (e.g. Neon's pooled
# endpoint, which suspends idle computes). No persistent connections are
# kept between requests, and Django verifies each reused connection's
# health before handing it out.
DATABASES["default"]["CONN_MAX_AGE"] = env.int("DJANGO_CONN_MAX_AGE", default=0)
DATABASES["default"]["CONN_HEALTH_CHECKS"] = env.bool(
    "DJANGO_CONN_HEALTH_CHECKS", default=True
)

# Password validation
# https://docs.djangoproject.com/en/5.2/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
    },
]

# Internationalization
# https://docs.djangoproject.com/en/5.2/topics/i18n/

LANGUAGE_CODE = "en-us"

TIME_ZONE = "Asia/Kolkata"

USE_I18N = True

USE_TZ = True

# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/5.2/howto/static-files/

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

if DEBUG:
    STORAGES = {
        "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
        "staticfiles": {
            "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"
        },
    }
else:
    # Compressed + hashed manifest storage for production; WhiteNoise
    # serves the collected files with far-future cache headers.
    STORAGES = {
        "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
        "staticfiles": {
            "BACKEND": (
                "whitenoise.storage.CompressedManifestStaticFilesStorage"
            )
        },
    }

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# Django REST Framework
# https://www.django-rest-framework.org/api-guide/settings/

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticatedOrReadOnly",
    ],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ],
    # Public POST endpoints are rate-limited per scope (views opt in).
    "DEFAULT_THROTTLE_RATES": {
        "consultation": "5/hour",
        "whatsapp_click": "30/hour",
    },
    # Exactly one trusted proxy: Render's edge. DRF then derives the
    # throttle identity from the RIGHTMOST X-Forwarded-For address — the
    # one Render appends — so clients cannot rotate identities by
    # prepending spoofed addresses. Do NOT raise this if another proxy
    # layer is added in front; do NOT set it for direct/exposed deploys.
    "NUM_PROXIES": 1,
}

# WhatsApp provider — "mock" simulates sends without network calls.
# A real provider (official WhatsApp Business Platform) slots in here
# once Meta Business credentials exist. See apps/whatsapp/services.py.
WHATSAPP_PROVIDER = env("WHATSAPP_PROVIDER", default="mock")

# Consultation notification email (Resend). Delivery stays DISABLED
# until CONSULTATION_EMAIL_ENABLED=true AND all three values below are
# set — see apps/content/notifications.py for the fail-closed logic.
# RESEND_FROM_EMAIL must belong to a verified Resend sending domain.
CONSULTATION_EMAIL_ENABLED = env.bool("CONSULTATION_EMAIL_ENABLED", default=False)
RESEND_API_KEY = env("RESEND_API_KEY", default="")
RESEND_FROM_EMAIL = env("RESEND_FROM_EMAIL", default="")
CONSULTATION_NOTIFY_TO = env("CONSULTATION_NOTIFY_TO", default="")
# Kept as a raw string: apps/content/notifications.py validates the
# numeric range (1–60s) and raises a clear EmailConfigError on bad input
# instead of crashing settings import or accepting unbounded timeouts.
RESEND_TIMEOUT_SECONDS = env("RESEND_TIMEOUT_SECONDS", default="10.0")

# CORS — restricted to the frontend origin(s) from env
# https://github.com/adaltas/django-cors-headers

CORS_ALLOWED_ORIGINS = env("CORS_ALLOWED_ORIGINS")
CORS_ALLOW_CREDENTIALS = False

# --- Production security -------------------------------------------------
# All values are environment-controlled so local development keeps working
# over plain HTTP. Enable the TLS/proxy flags only behind the hosting
# platform's TLS-terminating proxy (Render). Never enable HSTS preload.

# Honour X-Forwarded-Proto ONLY when deployed behind a trusted proxy that
# terminates TLS. Leave false everywhere else (default).
DJANGO_TRUST_PROXY = env.bool("DJANGO_TRUST_PROXY", default=False)
if DJANGO_TRUST_PROXY:
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")

# Redirect http -> https. Defaults on only when the trusted proxy header
# is configured and DEBUG is off, so request.is_secure() is accurate.
SECURE_SSL_REDIRECT = env.bool(
    "DJANGO_SECURE_SSL_REDIRECT",
    default=DJANGO_TRUST_PROXY and not DEBUG,
)

SESSION_COOKIE_SECURE = env.bool(
    "DJANGO_SESSION_COOKIE_SECURE", default=not DEBUG
)
CSRF_COOKIE_SECURE = env.bool("DJANGO_CSRF_COOKIE_SECURE", default=not DEBUG)

# HSTS stays off unless explicitly configured (seconds). No preload.
SECURE_HSTS_SECONDS = env.int("DJANGO_SECURE_HSTS_SECONDS", default=0)
if SECURE_HSTS_SECONDS:
    SECURE_HSTS_INCLUDE_SUBDOMAINS = env.bool(
        "DJANGO_SECURE_HSTS_INCLUDE_SUBDOMAINS", default=False
    )

SECURE_CONTENT_TYPE_NOSNIFF = env.bool(
    "DJANGO_SECURE_CONTENT_TYPE_NOSNIFF", default=True
)
SECURE_REFERRER_POLICY = env(
    "DJANGO_SECURE_REFERRER_POLICY", default="same-origin"
)
X_FRAME_OPTIONS = env("DJANGO_X_FRAME_OPTIONS", default="DENY")

# Minimal logging to stdout/stderr (captured by the platform's log drain).
# Never log request bodies — consultation PII must not appear in logs.
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "simple": {
            "format": "%(asctime)s %(levelname)s %(name)s %(message)s"
        },
    },
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
            "formatter": "simple",
        },
    },
    "root": {
        "handlers": ["console"],
        "level": env("DJANGO_LOG_LEVEL", default="INFO"),
    },
}
