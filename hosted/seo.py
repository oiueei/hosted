"""What this deployment tells the machines that read it, beyond the sitemap.

Addresses come from where each page's own address lives (``pages``, ``landings.json``,
``doors.json``) and the origin is the site's, so a page that moves does not leave a
file here pointing at where it was.
"""

import re

from django.conf import settings
from django.http import Http404, HttpResponse
from django.views.decorators.cache import cache_control
from django.views.decorators.http import require_safe

from .pages import DEMOS_PATHS, DOORS_FILE, LANDINGS_FILE, PATHS, read_content, site_root

LLMS_TEXT = """\
# OIUEEI

> A website to share things with the people you trust: give away, sell, lend, rent out, book, order or swap.
> Your friends, family and neighbours first, and a second life for what you own. No ads, no tracking.

On OIUEEI someone starts a group for their circle and puts things in it: a stall (give away or sell second-hand), a
library of things (lend or rent out), a shed (book rooms or machines by the day or the hour), a studio (things made to
order), shared things the group books (a van, a drone) or a swap. Then the people in the group ask for what they need.
Housing co-ops, associations and neighbourhood groups use it to share what they have.

- [Home]({home}) · [En español]({home_es}) · [En català]({home_ca})
- [Library of things]({library})
- [Give away or sell second-hand]({give})
- [Book, order, share and swap]({other})
- [For organisations]({orgs})
- [Example groups you can look around without an account]({demos})
- [Frequently asked questions]({faq})
- [Try it free]({popin})
- [Privacy and legal]({legal})
"""  # noqa: E501  (prose, served as written)


def indexnow_key():
    """The deployment's IndexNow key, or ``""`` when there is none that would work."""
    key = settings.INDEXNOW_KEY
    return key if re.fullmatch(r"[0-9a-fA-F]{32}", key) else ""


def llms_text():
    root = site_root()
    landings = read_content(LANDINGS_FILE)["pages"]
    doors = read_content(DOORS_FILE)
    paths = {
        "home": PATHS["en"],
        "home_es": PATHS["es"],
        "home_ca": PATHS["ca"],
        "library": landings["lend"]["paths"]["en"],
        "give": landings["give"]["paths"]["en"],
        "other": landings["other"]["paths"]["en"],
        "orgs": landings["orgs"]["paths"]["en"],
        "demos": DEMOS_PATHS["en"],
        "faq": doors["faq"]["paths"]["en"],
        "popin": doors["popin"]["paths"]["en"],
        "legal": "/legal",
    }
    return LLMS_TEXT.format(**{name: f"{root}{path}" for name, path in paths.items()})


@require_safe
@cache_control(public=True, max_age=3600)
def llms_txt(request):
    return HttpResponse(llms_text(), content_type="text/plain; charset=utf-8")


@require_safe
def indexnow_key_file(request, name):
    """``/<key>.txt``, how IndexNow checks that whoever sends the addresses runs the
    site. Any other name is not a file here."""
    if not indexnow_key() or name != indexnow_key():
        raise Http404
    return HttpResponse(name, content_type="text/plain; charset=utf-8")
