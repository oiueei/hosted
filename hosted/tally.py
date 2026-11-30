"""Where "Contact us" lives on this deployment: a form on Tally, one per language.

The footer's "Contact us" and "Ideas and bugs" go to Tally forms
(`frontend/src/deployment/index.js`, `externalForms`), opened in a new tab. The server
keeps the "Contact us" addresses for the one way to reach it that does not pass through
the footer: `/contact`, a page of core's, typed into the browser or saved in a bookmark
(`views.ContactRedirect`), and for the email that tells somebody an old request was not
approved. **They are written twice**, here and in the JavaScript, and
`core/tests/integration/test_hosted_tally.py` reads both files so the two cannot come apart.

The addresses are used exactly as written: nothing about the person is added to them.
"""

from django.utils.translation.trans_real import parse_accept_lang_header

DEFAULT_LANGUAGE = "es"

CONTACT = {
    "es": "https://tally.so/r/PdaOy1",
    "ca": "https://tally.so/r/Gx2lye",
    "en": "https://tally.so/r/Y5LagN",
}


def contact_url(language=None):
    """The "Contact us" form in ``language`` — ``es`` for a blank or unknown one.

    It never raises, and a language there is no
    form in is the Spanish one.
    """
    return CONTACT.get(language or "", CONTACT[DEFAULT_LANGUAGE])


def browser_language(request):
    """The first language the browser asks for that there is a form in — else ``es``.

    From ``Accept-Language``, by the browser's own order of preference (the ``q``
    values), taking ``ca-ES`` as ``ca``. Nothing the browser asks for that this
    deployment does not speak (``fr``, ``*``), no header, or one that does not parse, is
    the Spanish form — the same answer ``contact_url`` gives for an unknown
    language, not Django's ``LANGUAGE_CODE`` (English), which is what
    ``get_language_from_request`` falls back to here and would send a visitor with no
    header to the English form.
    """
    for tag, _quality in parse_accept_lang_header(request.META.get("HTTP_ACCEPT_LANGUAGE", "")):
        language = tag.split("-")[0]
        if language in CONTACT:
            return language
    return DEFAULT_LANGUAGE
