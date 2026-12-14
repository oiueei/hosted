"""
Production settings for OIUEEI project.
Uses PostgreSQL and configured for Heroku deployment.
"""

import os

import dj_database_url
from django.core.exceptions import ImproperlyConfigured

from .base import *  # noqa: F401, F403

DEBUG = False

# Fail fast if production is started with a weak or placeholder SECRET_KEY — the
# CI test key, or anything too short to be a real Django-generated secret. base.py
# already requires it to be set; this additionally enforces production-grade entropy.
if len(SECRET_KEY) < 50 or SECRET_KEY.startswith("test-secret-key"):  # noqa: F405
    raise ImproperlyConfigured("SECRET_KEY must be a strong production value (>= 50 characters).")

# Error monitoring via Sentry — opt-in, only active when SENTRY_DSN is set. Part
# of this deployment's service layer, not of what OIUEEI distributes. Honours
# DESIGN.md §9: no PII leaves our servers — default PII is off, and request
# cookies/auth headers plus user identity are scrubbed before any event is sent.
#
# The project lives in Sentry's **EU region**, so events land in Germany — and the
# only thing that says so is the DSN itself: `…ingest.de.sentry.io` rather than
# `…ingest.us.sentry.io`. There is no region setting here to check it against, and
# the region is fixed when the *organisation* is created (Sentry cannot move an
# existing one, which is why this deployment had to make a new one), so a DSN
# pasted from a US organisation would quietly ship errors across the Atlantic
# while the privacy notice keeps naming Germany. If it is ever rotated, look:
#
#     heroku config:get SENTRY_DSN -a <app> | sed 's|.*@||'
SENTRY_DSN = os.environ.get("SENTRY_DSN", "")
if SENTRY_DSN:
    import sentry_sdk

    def _scrub_pii(event, _hint):
        request = event.get("request")
        if request:
            request.pop("cookies", None)
            headers = request.get("headers") or {}
            for header in ("Authorization", "Cookie", "X-Forwarded-For"):
                headers.pop(header, None)
        event.pop("user", None)
        return event

    sentry_sdk.init(
        dsn=SENTRY_DSN,
        send_default_pii=False,
        traces_sample_rate=0.0,
        before_send=_scrub_pii,
    )


def _require_env(name):
    """Fail fast instead of silently shipping a YOUR-DOMAIN.com placeholder."""
    value = os.environ.get(name)
    if not value:
        raise ImproperlyConfigured(f"{name} must be set in production.")
    return value


# Database: PostgreSQL via DATABASE_URL
DATABASES = {
    "default": dj_database_url.config(
        default=os.environ.get("DATABASE_URL"),
        conn_max_age=600,
        conn_health_checks=True,
        ssl_require=True,
    )
}

# Security settings for production
SECURE_SSL_REDIRECT = True
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SECURE_REFERRER_POLICY = "strict-origin-when-cross-origin"

# CORS: Configure from environment variable
# React served by Django = same origin = no CORS needed typically
# Only set if frontend is on different domain
CORS_ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get("CORS_ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]
CORS_ALLOW_CREDENTIALS = True

# CSRF trusted origins: same shape as CORS above, and for the same reason.
#
# base.py defaults this to `http://localhost:3000,http://127.0.0.1:3000` so a
# developer needs no .env to run the SPA, and production inherited that default
# whenever the config var was unset — quietly trusting a developer's laptop as a
# CSRF origin against the live site. CORS was already rebuilt here to fail
# closed; this was the one place the pattern wasn't applied, and an inconsistency
# in fail-closed defaults is exactly the kind that survives review.
#
# Empty is the right default. Django checks the Origin against the request's own
# host first, so a same-origin SPA — which is how this is served — needs nothing
# here at all; the list only matters for a frontend on another domain, and that
# deployment knows to set it (see .env.example, alongside CORS_ALLOWED_ORIGINS).
CSRF_TRUSTED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get("CSRF_TRUSTED_ORIGINS", "").split(",")
    if origin.strip()
]

# Email: Configure for production (e.g., SendGrid, Mailgun)
EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
EMAIL_HOST = os.environ.get("EMAIL_HOST", "smtp.sendgrid.net")
EMAIL_PORT = int(os.environ.get("EMAIL_PORT", 587))
EMAIL_USE_TLS = True
# Cap the SMTP socket so a slow/hung provider can't stall a web dyno until the
# 30s Heroku router timeout (H12). Email is currently sent synchronously.
EMAIL_TIMEOUT = int(os.environ.get("EMAIL_TIMEOUT", 10))
EMAIL_HOST_USER = os.environ.get("EMAIL_HOST_USER", "apikey")
EMAIL_HOST_PASSWORD = os.environ.get("EMAIL_HOST_PASSWORD", "")
DEFAULT_FROM_EMAIL = _require_env("DEFAULT_FROM_EMAIL")

# Dispatch magic-link emails off the request thread (see base.EMAIL_SEND_ASYNC /
# core.views.auth._send_magic_link) so request-link returns in constant time and
# can't be used as an email-enumeration timing oracle. Other emails stay
# synchronous; EMAIL_TIMEOUT bounds the SMTP socket in both cases.
EMAIL_SEND_ASYNC = True

# Static files with WhiteNoise
# React build output (frontend/dist/) is included so collectstatic picks it up
STATICFILES_DIRS = [BASE_DIR / "frontend" / "dist"]  # noqa: F405

# WhiteNoise serves the static React build. It goes right AFTER the
# SecurityHeadersMiddleware (added in base at index 1), never before it: WhiteNoise
# short-circuits the middleware chain for static files (including the SPA's
# index.html), so any middleware after it never runs for those responses — CSP and
# Permissions-Policy would be missing from the app shell if the order were reversed.
MIDDLEWARE.insert(2, "whitenoise.middleware.WhiteNoiseMiddleware")  # noqa: F405
STORAGES = {
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
    },
}

# Disable BrowsableAPIRenderer in production
REST_FRAMEWORK = {  # noqa: F405
    **REST_FRAMEWORK,  # noqa: F405
    "DEFAULT_RENDERER_CLASSES": [
        "rest_framework.renderers.JSONRenderer",
    ],
}

# Magic link and RSVP base URLs for production
MAGIC_LINK_BASE_URL = _require_env("MAGIC_LINK_BASE_URL")
RSVP_BASE_URL = _require_env("RSVP_BASE_URL")
SHARE_LINK_BASE_URL = _require_env("SHARE_LINK_BASE_URL")

# Logging for production with security logger
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "verbose": {
            "format": "{levelname} {asctime} {module} {message}",
            "style": "{",
        },
        "security": {
            "format": "{levelname} {asctime} [SECURITY] {message}",
            "style": "{",
        },
    },
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
            "formatter": "verbose",
        },
        "security_console": {
            "class": "logging.StreamHandler",
            "formatter": "security",
        },
    },
    "root": {
        "handlers": ["console"],
        "level": "WARNING",
    },
    "loggers": {
        "django": {
            "handlers": ["console"],
            "level": "WARNING",
            "propagate": False,
        },
        "security": {
            "handlers": ["security_console"],
            "level": "INFO",
            "propagate": False,
        },
    },
}

# ─────────────────────────────────────────────────────────────
# THE SERVICE LAYER OF THIS DEPLOYMENT (this deployment only)
#
# `hosted/` is this operator's own app: the open sign-up door, the page saying
# what this service is, who may run a community collection or lend things, and
# whatever any of it costs. It is not part of what OIUEEI distributes — see
# SELF_HOSTING.md — and it only ever adds: it mounts its own URLs, supplies
# its own policy, and imports from `core` while `core` knows nothing about it.
#
# Declared in code rather than left to config vars on purpose. An app installed
# with its routes unmounted fails **silently** — the deployment simply stops
# answering a URL it used to — and that is not a thing to leave to remembering
# two Heroku settings. Anything the environment adds is kept alongside.
# ─────────────────────────────────────────────────────────────
INSTALLED_APPS += ["hosted"]  # noqa: F405
DEPLOYMENT_URLCONFS = [*DEPLOYMENT_URLCONFS, "hosted.urls"]  # noqa: F405
# IndexNow (`hosted.seo`): 32 hexadecimal characters; unset, there is no key file and
# `ping_indexnow` refuses to run.
INDEXNOW_KEY = os.environ.get("INDEXNOW_KEY", "")
# The old addresses of pages that moved. Only here, not in development.py: see the module.
DEPLOYMENT_URLCONFS = [*DEPLOYMENT_URLCONFS, "hosted.moved_urls"]

# Community collections, lending and renting wait for a person to be read and
# approved; giving and selling never do. Set here and NOT in development.py: the
# upstream suite runs on those settings, and narrowing the product there would
# have OIUEEI's own tests asserting this deployment's rules. The tests for this
# app turn it on themselves.
CREATOR_POLICY = "hosted.policy.HostedCreatorPolicy"

# The front page as whoever runs no JavaScript reads it, at /, /es and /ca, and in the
# sitemap. Not in development.py either: the upstream suite expects the site's card at /.
DEPLOYMENT_PAGES = "hosted.pages.pages"

# Where `manage.py stats_summary` mails its weekly report, and on which weekday
# (0=Monday … 6=Sunday). Unset STATS_EMAIL and the command still prints to the
# log and simply skips the email — which is what a review app should do.
STATS_EMAIL = os.environ.get("STATS_EMAIL", "")
STATS_EMAIL_WEEKDAY = int(os.environ.get("STATS_EMAIL_WEEKDAY", "0"))
