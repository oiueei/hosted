"""The open door of a hosted OIUEEI.

Upstream there is none: an account exists because somebody chose to admit a
specific person, and `POST /auth/join/` creates nothing without a share token or
a public collection's code. That is the right default for software people
self-host — and the wrong one for a service that wants strangers to be able to
walk in and look around.

So this view is the operator's answer, and it lives here because it *is* the
operator's answer. It is deliberately the thing the standalone refuses to be: an
endpoint that takes an email and returns an account.

Mounted at the historical `/api/v1/auth/pop-in/` (see `urls.py`) so the links
already in the world keep working.
"""

import logging

from django.conf import settings
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.vary import vary_on_headers
from django.views.generic import RedirectView
from django_ratelimit.decorators import ratelimit
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from core.models import RSVP, Collection, Language, User
from core.models.event import Event
from core.serializers import RequestLinkSerializer
from core.utils import get_client_ip, redact_email

# Imported, never copied. The join side effects — the idempotent membership add,
# the first-join MEMBER_JOINED event, the welcome PDF, the capacity alarm — are
# product behaviour and must stay identical whichever door someone came through;
# a second implementation here would drift within a release. The dependency runs
# in the only direction that is safe: the service layer depends on the product.
from core.views.auth import _join_collection, _send_magic_link, email_ratelimit_key

from .models import CreatorGrant
from .tally import browser_language, contact_url

security_logger = logging.getLogger("security")


class PopInView(APIView):
    """
    POST /api/v1/auth/pop-in/

    Creates the account on the spot and joins it to every `is_onboarding`
    collection, then emails a magic link. No prior invitation, no token.

    A `share_token` or a `collection_code` is still honoured, and takes
    precedence: someone arriving with a specific collection in hand joins that
    one. Those two paths are product, so they are delegated to `JoinView` rather
    than reimplemented — this view only owns the case upstream refuses, which is
    the case with no target at all.
    """

    permission_classes = [AllowAny]

    @method_decorator(ratelimit(key="ip", rate="5/m", method="POST", block=True))
    @method_decorator(ratelimit(key=email_ratelimit_key, rate="5/h", method="POST", block=True))
    def post(self, request):
        # Local import: `JoinView` is a view class, and importing it at module
        # level would tie this module's import order to `core.urls`.
        from core.views.auth import JoinView

        serializer = RequestLinkSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"].lower()
        share_token = (request.data.get("share_token") or "").strip() or None
        collection_code = (request.data.get("collection_code") or "").strip() or None

        # Pointed at a specific collection? That is the product's path, verbatim.
        target, _source = JoinView._resolve_target(share_token, collection_code)
        if target is not None:
            return JoinView.as_view()(request._request)

        return self._open_door(request, email)

    def _open_door(self, request, email):
        """Create the account and put it in the demo collections.

        The part that only makes sense on a service someone is running for
        strangers, and the reason this app exists.
        """
        ip = get_client_ip(request)
        language = (request.data.get("language") or "").strip().lower()
        if language not in Language.values:
            language = ""

        onboarding_collections = list(Collection.objects.filter(is_onboarding=True))

        user, created = User.objects.get_or_create(email=email)
        if created:
            if language:
                user.language = language
                user.save(update_fields=["language"])
            Event.log(Event.Kind.USER_JOINED, actor=user)

        for collection in onboarding_collections:
            _join_collection(collection, user, source=Event.Source.ONBOARDING)

        # No `target_code`: they came to look around, not to reach one group, so
        # verifying the link lands them on the welcome page rather than dropping
        # them into a collection. `origin=POPIN` is what tells VerifyLinkView so.
        rsvp = RSVP.objects.create(
            user_code=user,
            user_email=email,
            origin=RSVP.Origin.POPIN,
        )
        magic_link_base = getattr(settings, "MAGIC_LINK_BASE_URL", "http://localhost:3000/verify")
        _send_magic_link(email, f"{magic_link_base}/{rsvp.token}", user=user)

        security_logger.info(
            f"Pop-in request for {redact_email(email)} from IP {ip} "
            f"(new_user={created}, onboarding_collections={len(onboarding_collections)})"
        )

        # Byte-identical to `JoinView`'s, and it has to stay that way: the two
        # views answer the same URL space, and a visitor must not be able to tell
        # which one handled their request — nor, on this one, whether the address
        # already had an account.
        return Response(
            {"message": "Check your email — we've sent you a magic link to join OIUEEI."},
            status=status.HTTP_200_OK,
        )


class NewCollectionRedirect(RedirectView):
    """The old addresses of "Request access" go to `/new`, where anyone can create.

    `/request-access/`, `/access/library` and `/access/shed` were the pages where somebody
    asked for what was withheld; nothing is withheld now, and the addresses are still out
    in the world: in emails already sent, in bookmarks, in whatever somebody was once sent.
    Without a route they fall into the SPA's catch-all, which reads them as the profile of
    a user and shows a broken page. **301**: the page is not coming back at these
    addresses, and what replaces it does not depend on who asks.
    """

    permanent = True
    url = "/new"
    query_string = False


class DemosRedirect(RedirectView):
    """`/welcome` was where the example groups were; they are at `/demos`.

    The SPA makes the same move for a link followed inside the app. This one answers the
    address opened as a page of its own, so a search engine carries what it knew across.
    """

    url = "/demos"
    permanent = True
    query_string = True


@method_decorator(vary_on_headers("Accept-Language"), name="dispatch")
class ContactRedirect(RedirectView):
    """`/contact` — a page of core's — goes to the Tally form of "Contact us".

    `/contact` is the support page core ships, but here the contact form is a Tally one
    (`tally.py`; the site footer already goes to it), and the address is typed into the
    browser or saved somewhere: a bookmark, whatever somebody was once sent. A link inside
    the app would not reach this view — React Router answers it without asking the server —
    so what arrives here is the address opened as a page of its own.

    **302, not 301**, and ``Vary: Accept-Language``, for the reasons of
    ``RequestAccessRedirect``: the form is a service's, in a language chosen from the browser.
    """

    permanent = False

    def get_redirect_url(self, *args, **kwargs):
        return contact_url(browser_language(self.request))


class CreatorGrantView(APIView):
    """``GET /api/v1/hosted/me/creator-grant/`` — whether this account creates for free.

    ``{"reason": "EARLY_ADOPTER", "free_until": null}`` for somebody with a mark that still
    holds (no end date means for ever), and ``{"reason": null, "free_until": null}`` for
    somebody with none or whose has run out: the page that reads it says the general thing to
    everyone who is not marked, and does not need to tell the two apart.
    """

    permission_classes = [IsAuthenticated]

    @method_decorator(ratelimit(key="user", rate="60/m", method="GET", block=True))
    def get(self, request):
        grant = CreatorGrant.objects.filter(user=request.user).first()
        if grant is None or not grant.is_active(timezone.localdate()):
            return Response({"reason": None, "free_until": None})
        return Response({"reason": grant.reason, "free_until": grant.free_until})
