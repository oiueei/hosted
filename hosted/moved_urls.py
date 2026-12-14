"""Addresses of this deployment's own pages that have moved.

Apart from ``hosted.urls`` because only ``config/settings/production.py`` names it: the
upstream suite runs on the development settings and uses ``/welcome`` as the sample of a
deployment's page, which a redirect mounted there would swallow.
"""

from django.urls import path

from .views import DemosRedirect

# Both spellings: the slash-less one resolves to the SPA catch-all, so APPEND_SLASH never
# gets to it.
urlpatterns = [
    path("welcome/", DemosRedirect.as_view(), name="welcome"),
    path("welcome", DemosRedirect.as_view(), name="welcome-no-slash"),
]
