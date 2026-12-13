"""What a reader that runs no JavaScript gets from this deployment's front page.

``DEPLOYMENT_PAGES`` points here (``config/settings/production.py``): ``/``, ``/es`` and
``/ca`` each with its own title, description, language, links to the other two, text and
structured data (see ``core.services.link_preview``). The words are the SPA's own, read
from the file its front page is painted from, so the two cannot come to say different things.
"""

import json
from functools import cache
from html import escape
from pathlib import Path

from django.conf import settings

from core.services.link_preview import site_json_ld

COPY_FILE = Path(__file__).resolve().parents[1] / "frontend/src/deployment/content/landing.json"

# The address of each language; `/` is also what a reader of any other language is given.
PATHS = {"en": "/", "es": "/es", "ca": "/ca"}
ALTERNATES = {**PATHS, "x-default": "/"}


@cache
def _copy():
    return json.loads(COPY_FILE.read_text(encoding="utf-8"))


def _paragraph(text):
    return f"<p>{escape(text)}</p>"


def _link(path, text):
    return f'<a href="{escape(path)}">{escape(text)}</a>'


def _body(copy):
    """The page's text, in the order the SPA paints it."""
    title = f"{copy['h1']['lead']} {copy['phrases'][0]} {copy['h1']['tail']}"
    doors = " · ".join(
        _link(path, copy["buttons"][key])
        for key, path in (("login", "/login"), ("examples", "/welcome"), ("try", "/popin"))
    )
    ways = "".join(
        f"<h3>{escape(way['title'])}</h3>{_paragraph(way['text'])}" for way in copy["ways"]
    )
    questions = ""
    for question in copy["questions"]:
        answer = escape(question["a"])
        if link := question.get("link"):
            answer += f" {_link(link['to'], link['label'])}"
        questions += f"<h3>{escape(question['q'])}</h3><p>{answer}</p>"
    founder = copy["founder"]
    return "".join(
        [
            "<main>",
            _paragraph(copy["beta"]),
            f"<h1>{escape(title)}</h1>",
            f"<p>{doors}</p>",
            f"<h2>{escape(copy['waysHeading'])}</h2>",
            ways,
            f"<h2>{escape(copy['commitmentHeading'])}</h2>",
            _paragraph(copy["commitment"]),
            f"<h2>{escape(copy['howHeading'])}</h2>",
            _paragraph(copy["how"]),
            f"<h2>{escape(copy['questionsHeading'])}</h2>",
            questions,
            f"<p>{_link('/faq', copy['more']['faq'])}</p>",
            f"<h2>{escape(founder['heading'])}</h2>",
            *(_paragraph(text) for text in founder["paragraphs"]),
            _paragraph(founder["closing"]),
            _paragraph(founder["signature"]),
            "</main>",
        ]
    )


def pages(_instance_lang):
    """The three addresses of the front page. Each is in the language of its address,
    whatever the instance's own."""
    # The site's own address, worked out as the emails do: MAGIC_LINK_BASE_URL ends in /verify.
    root = settings.MAGIC_LINK_BASE_URL.rsplit("/", 1)[0]
    result = {}
    for lang, path in PATHS.items():
        copy = _copy()[lang]
        result[path] = {
            "title": copy["title"],
            "description": copy["description"],
            "lang": lang,
            "alternates": ALTERNATES,
            "body_html": _body(copy),
            "json_ld": {
                **site_json_ld(f"{root}{path}"),
                "description": copy["description"],
                "inLanguage": lang,
            },
        }
    return result
