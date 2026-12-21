"""What a reader that runs no JavaScript gets from this deployment's own pages.

``DEPLOYMENT_PAGES`` points here (``config/settings/production.py``): the front page at ``/``,
``/es`` and ``/ca``, the example groups at ``/demos``, ``/es/demos`` and ``/ca/demos``, the
landing of each kind of group, the help page and the open door, in one address per language,
each with its own title, description, language, links to the other two, text and structured data
(see ``core.services.link_preview``). The words are the SPA's own, read from the files those
pages are painted from, so the two cannot come to say different things.
"""

import json
import re
from functools import cache
from html import escape
from pathlib import Path

from django.conf import settings

from core.services.link_preview import SITE_NAME

CONTENT = Path(__file__).resolve().parents[1] / "frontend/src/deployment/content"
COPY_FILE = CONTENT / "landing.json"
DEMOS_FILE = CONTENT / "demos.json"
LANDINGS_FILE = CONTENT / "landings.json"
DOORS_FILE = CONTENT / "doors.json"
CONTRIBUTING_FILE = CONTENT / "contributing.json"
FAQ_DIR = CONTENT / "faq"

# The address of each language; the English one is also what a reader of any other is given.
PATHS = {"en": "/", "es": "/es", "ca": "/ca"}

# The picture a chat app or a search result shows for any of these pages, one per language
# (``frontend/public/share-images``, served under ``/static/``), with what it shows for whoever
# cannot see it.
SHARE_IMAGE_SIZE = (1200, 630)
SHARE_ALT = {
    "en": "OIUEEI: the headline and screens of a library of things, a bakery's orders, a booking "
    "page and a group's appearance settings.",
    "es": "OIUEEI: el titular y pantallas de una biblioteca de cosas, los encargos de un obrador, "
    "una página de reservas y los ajustes de apariencia de un grupo.",
    "ca": "OIUEEI: el titular i pantalles d'una biblioteca de coses, els encàrrecs d'un obrador, "
    "una pàgina de reserves i els ajustos d'aparença d'un grup.",
}


def _share_image(lang):
    width, height = SHARE_IMAGE_SIZE
    return {
        "url": f"/static/share-images/oiueei-share-{lang}.png",
        "width": width,
        "height": height,
        "alt": SHARE_ALT[lang],
    }


DEMOS_PATHS = {"en": "/demos", "es": "/es/demos", "ca": "/ca/demos"}
# The address the app's footer gives for "what OIUEEI is" in English: the front page under a
# second address, so it names the front page's own as its canonical and is not in the sitemap.
ABOUT_PATH = "/about"


@cache
def read_content(file):
    return json.loads(file.read_text(encoding="utf-8"))


def _paragraph(text):
    return f"<p>{escape(text)}</p>"


def _link(path, text):
    return f'<a href="{escape(path)}">{escape(text)}</a>'


def _door(page, lang):
    """The address of the help page or of the open door in this language."""
    return read_content(DOORS_FILE)[page]["paths"][lang]


def _with_home(body, lang):
    """A page's text, closed by a link to the front page in its language (``/``, ``/es``, ``/ca``),
    named by the site's own name, so a reader or a crawler that has only this page can find the
    one that says what OIUEEI is."""
    link = f"<p>{_link(PATHS[lang], SITE_NAME)}</p>"
    return body[: -len("</main>")] + link + "</main>"


def _doors(front, demos_path, lang):
    """The three buttons at the top of a marketing page, as links."""
    links = " · ".join(
        _link(path, front["buttons"][key])
        for key, path in (
            ("login", "/login"),
            ("examples", demos_path),
            ("try", _door("popin", lang)),
        )
    )
    return f"<p>{links}</p>"


def _questions(front, questions, lang, heading=None, more=None):
    """The questions that close a marketing page, and the way to the rest of them. A page that
    does not ask three of them names its own ``heading``, and one whose questions are not all in
    the help page its own ``more`` line."""
    parts = [f"<h2>{escape(heading or front['questionsHeading'])}</h2>"]
    for question in questions:
        answer = escape(_plain(question["a"]))
        if link := question.get("link"):
            answer += f" {_link(link['to'], link['label'])}"
        parts.append(f"<h3>{escape(question['q'])}</h3><p>{answer}</p>")
    parts.append(f"<p>{_link(_door('faq', lang), (more or front['more'])['faq'])}</p>")
    return "".join(parts)


def _details(copy, landings, lang):
    """The cards that lead to the pages of the kinds of group, in this language."""
    cards = "".join(
        f"{_paragraph(detail['text'])}"
        f"<p>{_link(landings['pages'][detail['id']]['paths'][lang], detail['button'])}</p>"
        for detail in copy["details"]
    )
    return f"<h2>{escape(copy['detailHeading'])}</h2>{cards}"


def _body(copy, demos_path, details, lang):
    """The front page's text, in the order the SPA paints it."""
    title = f"{copy['h1']['lead']} {copy['phrases'][0]}"
    ways = "".join(
        f"<h3>{escape(way['title'])}</h3>{_paragraph(way['text'])}" for way in copy["ways"]
    )
    control = copy["control"]
    options = "".join(
        f"<li><strong>{escape(item['letter'])}:</strong> {escape(item['text'])}</li>"
        for item in control["items"]
    )
    founder = copy["founder"]
    return "".join(
        [
            "<main>",
            _paragraph(copy["beta"]),
            f"<h1>{escape(title)}</h1>",
            _doors(copy, demos_path, lang),
            f"<h2>{escape(copy['waysHeading'])}</h2>",
            ways,
            f"<h2>{escape(copy['commitmentHeading'])}</h2>",
            f"<p>{escape(copy['commitment'])} {_contributing_link(lang)}</p>",
            f"<h2>{escape(copy['howHeading'])}</h2>",
            _paragraph(copy["how"]),
            f"<h2>{escape(control['heading'])}</h2><ul>{options}</ul>",
            details,
            _questions(copy, copy["questions"], lang),
            f"<h2>{escape(founder['heading'])}</h2>",
            *(_paragraph(text) for text in founder["paragraphs"]),
            f"<p><strong>{escape(founder['closing'])}</strong><br>{escape(founder['signature'])}</p>",
            f"<h2>{escape(copy['news']['heading'])}</h2>",
            _paragraph(copy["news"]["text"]),
            f"<p>{_link(copy['news']['form'], copy['news']['button'])}</p>",
            "</main>",
        ]
    )


def _contributing_link(lang):
    """The link at the end of the front page's commitment, to the page for contributing."""
    contributing = read_content(CONTRIBUTING_FILE)
    return _link(contributing["paths"][lang], f"{contributing[lang]['link']} →")


def _contributing_body(copy):
    """The text of "Contribute to OIUEEI", in the order the SPA paints it (the form is the
    SPA's alone)."""
    return "".join(
        [
            "<main>",
            f"<h1>{escape(copy['heading'])}</h1>",
            _paragraph(copy["intro"]),
            f"<h2>{escape(copy['helpHeading'])}</h2>",
            f"<ul>{''.join(f'<li>{_bold(item)}</li>' for item in copy['help'])}</ul>",
            f"<h2>{escape(copy['codeHeading'])}</h2>",
            _paragraph(copy["code"]),
            f"<h2>{escape(copy['writeHeading'])}</h2>",
            _paragraph(copy["writeIntro"]),
            "</main>",
        ]
    )


def _list(items):
    return f"<ul>{''.join(f'<li>{escape(item)}</li>' for item in items)}</ul>"


def _kind_body(copy, common, front, demos_path, lang):
    """The text of the landing of a kind of group, in the order the SPA paints it. A question
    marked ``front`` is the front page's own."""
    asked = {question["id"]: question for question in front["questions"]}
    questions = [asked[q["front"]] if "front" in q else q for q in copy["questions"]]
    return "".join(
        [
            "<main>",
            _paragraph(front["beta"]),
            f"<h1>{escape(copy['h1'])}</h1>",
            _paragraph(copy["intro"]) if "intro" in copy else "",
            _doors(front, demos_path, lang),
            f"<h2>{escape(copy['h2'])}</h2>",
            _list(copy["cards"]),
            f"<h2>{escape(common['heading'])}</h2>",
            _list(common["items"]),
            _questions(front, questions, lang, copy.get("questionsHeading"), copy.get("more")),
            "</main>",
        ]
    )


def _target(group, lang):
    """Where a card leads: to its group, or to the open door for one not open to visitors."""
    return f"/{group['kind'].lower()}/{group['code']}" if group["open"] else _door("popin", lang)


def _demos_body(blocks, copy, landings, lang):
    """The text of ``/demos``, in the order the SPA paints it. Each block's heading leads to
    the page of its kinds of group."""
    parts = ["<main>", f"<h1>{escape(copy['heading'])}</h1>", _paragraph(copy["intro"])]
    for block in blocks:
        landing = landings["pages"][block["id"]]["paths"][lang]
        parts.append(f"<h2>{_link(landing, copy['blocks'][block['id']])}</h2>")
        for group in block["groups"]:
            card = copy["cards"][group["code"]]
            parts.append(
                f"<h3>{escape(card['title'])}</h3>{_paragraph(card['try'])}"
                f"<p>{_link(_target(group, lang), card['verb'])}</p>"
            )
    return "".join([*parts, "</main>"])


def _demos_list(blocks, copy, root, lang):
    """The ten groups as a list. One not open to visitors has no address of its own to give."""
    groups = [group for block in blocks for group in block["groups"]]
    items = []
    for position, group in enumerate(groups, start=1):
        item = {
            "@type": "ListItem",
            "position": position,
            "name": copy["cards"][group["code"]]["title"],
        }
        if group["open"]:
            item["url"] = f"{root}{_target(group, lang)}"
        items.append(item)
    return {
        "@context": "https://schema.org",
        "@type": "ItemList",
        "name": copy["title"],
        "inLanguage": lang,
        "itemListElement": items,
    }


def _bold(text):
    """Escaped first: what is put back is only the ``**bold**`` the answers write."""
    return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", escape(text))


def _answer(markdown):
    """The Markdown an answer of ``/faq`` is written in, which is this little: paragraphs, ``-``
    lists and ``**bold**``. As in the app, a line that starts with ``- `` is an item wherever it
    stands in a block, so a list may follow its introduction with no blank line between."""
    blocks = []
    for block in markdown.split("\n\n"):
        text, items = [], []

        def close_text():
            if text:
                blocks.append(f"<p>{_bold(chr(10).join(text))}</p>")
                text.clear()

        def close_items():
            if items:
                blocks.append(f"<ul>{''.join(f'<li>{_bold(item)}</li>' for item in items)}</ul>")
                items.clear()

        for line in block.split("\n"):
            if line.startswith("- "):
                close_text()
                items.append(line[2:])
            else:
                close_items()
                text.append(line)
        close_text()
        close_items()
    return "".join(blocks)


def _plain(markdown):
    """An answer as words alone, for the structured data."""
    return re.sub(r"(?m)^- ", "", markdown.replace("**", ""))


def _faq_body(copy, entries, lang):
    """The text of ``/faq``: each question under its own anchor, as on the page."""
    parts = ["<main>", f"<h1>{escape(copy['heading'])}</h1>"]
    for entry in entries:
        parts.append(f'<h2 id="{escape(entry["id"])}">{escape(entry["q"])}</h2>')
        parts.append(_answer(entry["a"]))
        if link := entry.get("link"):
            # The open door has an address per language; /legal has one only.
            target = _door("popin", lang) if link["to"] == "/popin" else link["to"]
            parts.append(f"<p>{_link(target, link['label'])}</p>")
    return "".join([*parts, "</main>"])


def _faq_data(entries, lang):
    return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "inLanguage": lang,
        "mainEntity": [
            {
                "@type": "Question",
                "name": entry["q"],
                "acceptedAnswer": {"@type": "Answer", "text": _plain(entry["a"])},
            }
            for entry in entries
        ],
    }


def _popin_body(form, lang):
    """What the open door says above its form, and the way to the questions."""
    return "".join(
        [
            "<main>",
            f"<h1>{escape(form['title'])}</h1>",
            _paragraph(form["description"]),
            f"<p>{_link(_door('faq', lang), form['faqLink'])}</p>",
            "</main>",
        ]
    )


def _web_page(url, copy, lang):
    return {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": copy["title"],
        "url": url,
        "description": copy["description"],
        "inLanguage": lang,
    }


def _app(url, copy, lang):
    """The front page as a schema.org ``WebApplication``. Not the product's own card
    (``site_json_ld``), which names the licence and the repository: what is offered here is the
    service."""
    return {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": SITE_NAME,
        "url": url,
        "description": copy["description"],
        "inLanguage": lang,
        "applicationCategory": "LifestyleApplication",
    }


def _page(copy, lang, paths, body_html, json_ld):
    return {
        "title": copy["title"],
        "description": copy["description"],
        "lang": lang,
        "alternates": {**paths, "x-default": paths["en"]},
        "image": _share_image(lang),
        "body_html": body_html,
        "json_ld": json_ld,
    }


def site_root():
    """The site's own address, worked out as the emails do: MAGIC_LINK_BASE_URL ends
    in /verify."""
    return settings.MAGIC_LINK_BASE_URL.rsplit("/", 1)[0]


def pages(_instance_lang):
    """The addresses of these pages. Each is in the language of its address, whatever
    the instance's own."""
    root = site_root()
    result = {}
    landings = read_content(LANDINGS_FILE)
    for lang, path in PATHS.items():
        copy = read_content(COPY_FILE)[lang]
        result[path] = _page(
            copy,
            lang,
            PATHS,
            _body(copy, DEMOS_PATHS[lang], _details(copy, landings, lang), lang),
            _app(f"{root}{path}", copy, lang),
        )
    # The same words and no versions of its own: the front page is the one to index.
    result[ABOUT_PATH] = {
        **{key: value for key, value in result[PATHS["en"]].items() if key != "alternates"},
        "canonical": PATHS["en"],
    }

    demos = read_content(DEMOS_FILE)
    for lang, path in DEMOS_PATHS.items():
        copy = demos[lang]
        result[path] = _page(
            copy,
            lang,
            DEMOS_PATHS,
            _with_home(_demos_body(demos["blocks"], copy, landings, lang), lang),
            _demos_list(demos["blocks"], copy, root, lang),
        )

    for landing in landings["pages"].values():
        for lang, path in landing["paths"].items():
            copy = landing[lang]
            body = _with_home(
                _kind_body(
                    copy,
                    landings["common"][lang],
                    read_content(COPY_FILE)[lang],
                    DEMOS_PATHS[lang],
                    lang,
                ),
                lang,
            )
            data = _web_page(f"{root}{path}", copy, lang)
            result[path] = _page(copy, lang, landing["paths"], body, data)

    doors = read_content(DOORS_FILE)
    for lang, path in doors["faq"]["paths"].items():
        copy = doors["faq"][lang]
        entries = read_content(FAQ_DIR / f"{lang}.json")
        body = _with_home(_faq_body(copy, entries, lang), lang)
        data = _faq_data(entries, lang)
        result[path] = _page(copy, lang, doors["faq"]["paths"], body, data)

    for lang, path in doors["popin"]["paths"].items():
        copy = doors["popin"][lang]
        data = _web_page(f"{root}{path}", copy, lang)
        body = _with_home(_popin_body(copy["form"], lang), lang)
        result[path] = _page(copy, lang, doors["popin"]["paths"], body, data)

    contributing = read_content(CONTRIBUTING_FILE)
    for lang, path in contributing["paths"].items():
        copy = contributing[lang]
        body = _with_home(_contributing_body(copy), lang)
        data = _web_page(f"{root}{path}", copy, lang)
        result[path] = _page(copy, lang, contributing["paths"], body, data)
    return result
