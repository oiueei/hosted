"""Routes this deployment adds, mounted through `DEPLOYMENT_URLCONFS`.

They are declared here rather than in `config/urls.py` so that file — which
upstream owns and evolves — is never edited here. See SELF_HOSTING.md §1.
"""

from django.urls import path, re_path

from .seo import indexnow_key_file, llms_txt
from .views import ContactRedirect, CreatorGrantView, NewCollectionRedirect, PopInView

app_name = "hosted"

urlpatterns = [
    # The historical path, kept exactly: it is in emails, in printed QR codes and
    # in whatever people bookmarked. Upstream renamed the endpoint it used to
    # share to /auth/join/ when the open door left the standalone; here the old
    # URL goes on answering, served by the view that actually does the old thing.
    path("api/v1/auth/pop-in/", PopInView.as_view(), name="pop-in"),
    # Whether the signed-in account creates for free (the beta notice on `/new` reads it).
    path("api/v1/hosted/me/creator-grant/", CreatorGrantView.as_view(), name="creator-grant"),
    # The old addresses of "Request access" (the page, the Tally redirect and the two sections
    # of the page that explained how to ask) go to `/new`. Each is declared with and without
    # the trailing slash, and on purpose: Django's APPEND_SLASH never rescues the slash-less
    # one, because `/request-access` *does* resolve (to the SPA catch-all in config/urls.py,
    # which matches everything outside static/, api/ and the admin prefix), and React Router
    # then reads it as a user code and calls `GET /api/v1/users/request-access/`: a 404 two
    # layers away from the missing slash. This urlconf is mounted before the catch-all
    # (config/urls.py::deployment_urlpatterns), so these win.
    path("request-access/", NewCollectionRedirect.as_view(), name="request-access"),
    path("request-access", NewCollectionRedirect.as_view(), name="request-access-no-slash"),
    path("access/library/", NewCollectionRedirect.as_view(), name="access-library"),
    path("access/library", NewCollectionRedirect.as_view(), name="access-library-no-slash"),
    path("access/shed/", NewCollectionRedirect.as_view(), name="access-shed"),
    path("access/shed", NewCollectionRedirect.as_view(), name="access-shed-no-slash"),
    # `/contact`, a page of core's, goes to the Tally form of "Contact us": see the view. Both
    # spellings, for the reason above: the slash-less one resolves to the SPA catch-all as well.
    path("contact/", ContactRedirect.as_view(), name="contact"),
    path("contact", ContactRedirect.as_view(), name="contact-no-slash"),
    # What AI assistants read about the site. Without it the SPA catch-all answered
    # with the app and a 200.
    path("llms.txt", llms_txt, name="llms-txt"),
    # IndexNow's key file. Only the shape of a key, so robots.txt and the rest are not
    # caught here.
    re_path(r"^(?P<name>[0-9a-fA-F]{32})\.txt$", indexnow_key_file, name="indexnow-key"),
]
