"""This deployment's pages as a search engine reads them.

``hosted.pages`` gives each address its own head and text from the file the SPA paints the
page from; ``core.services.link_preview`` serves them.
"""

import json
import re
from html import escape
from pathlib import Path
from xml.etree import ElementTree

import pytest
from django.test import Client, override_settings

from core.checks import check_deployment_pages
from core.tests.unit.test_production_origins import _production_settings
from hosted import pages as hosted_pages

HEAD = (
    '<!doctype html><html lang="en"><head><title>OIUEEI</title></head>'
    '<body><div id="root"></div></body></html>'
)
ADDRESSES = [("/", "en"), ("/es", "es"), ("/ca", "ca")]
DEMOS_ADDRESSES = [("/demos", "en"), ("/es/demos", "es"), ("/ca/demos", "ca")]
DEMOS = json.loads(hosted_pages.DEMOS_FILE.read_text(encoding="utf-8"))
COPY = json.loads(hosted_pages.COPY_FILE.read_text(encoding="utf-8"))
LANDINGS = json.loads(hosted_pages.LANDINGS_FILE.read_text(encoding="utf-8"))
# The addresses are written out: they are the decision, and the search results hold them.
KINDS = [
    ("lend", "/library-of-things", "/es/biblioteca-de-cosas", "/ca/biblioteca-de-coses"),
    ("give", "/give-away-or-sell", "/es/regalar-o-vender", "/ca/regalar-o-vendre"),
    (
        "other",
        "/book-order-share-swap",
        "/es/reservar-encargar-compartir",
        "/ca/reservar-encarregar-compartir",
    ),
    ("orgs", "/for-organisations", "/es/para-entidades", "/ca/per-a-entitats"),
]
QUESTION_TITLES = {
    "en": "Frequently asked questions",
    "es": "Preguntas frecuentes",
    "ca": "Preguntes freqüents",
}
ORGS_QUESTIONS = {
    "en": "What organisations usually ask",
    "es": "Lo que suele preguntar una entidad",
    "ca": "El que sol preguntar una entitat",
}
KIND_ADDRESSES = [
    (path, lang, kind)
    for kind, *paths in KINDS
    for lang, path in zip(("en", "es", "ca"), paths, strict=True)
]
DOORS = json.loads(hosted_pages.DOORS_FILE.read_text(encoding="utf-8"))
FAQ_ADDRESSES = [("/faq", "en"), ("/es/faq", "es"), ("/ca/faq", "ca")]
NEW_FAQ_IDS = ("local", "limites", "programa", "cobros", "avisos", "quien")
POPIN_ADDRESSES = [("/popin", "en"), ("/es/popin", "es"), ("/ca/popin", "ca")]
# The addresses are written out: they are the decision, and the search results hold them.
CONTRIBUTING_ADDRESSES = [
    ("/contributing", "en"),
    ("/es/colabora", "es"),
    ("/ca/col-labora", "ca"),
]
CONTRIBUTING = json.loads(hosted_pages.CONTRIBUTING_FILE.read_text(encoding="utf-8"))
# The titles and descriptions are written out: they are the decision.
HEADS = {
    "faq": {
        "en": (
            "Frequently asked questions: library of things · OIUEEI",
            "How to share, lend or give away things with your friends on OIUEEI, what it "
            "costs and what happens to your data, in short answers.",
        ),
        "es": (
            "Preguntas frecuentes sobre la biblioteca de cosas · OIUEEI",
            "Cómo compartir, prestar o regalar cosas con tus amigos en OIUEEI, cuánto "
            "cuesta y qué pasa con tus datos, en respuestas cortas.",
        ),
        "ca": (
            "Preguntes freqüents sobre la biblioteca de coses · OIUEEI",
            "Com compartir, prestar o regalar coses amb els teus amics a OIUEEI, quant "
            "costa i què passa amb les teves dades, en respostes curtes.",
        ),
    },
    "popin": {
        "en": (
            "Try it free: start a library of things in your group · OIUEEI",
            "Sign in with your email, no password, and start a group to share things with "
            "your friends, family or neighbours. Free during the beta.",
        ),
        "es": (
            "Pruébalo gratis: monta tu biblioteca de cosas · OIUEEI",
            "Entra con tu email, sin contraseña, y crea tu grupo para compartir cosas con "
            "tus amigos, tu familia o tus vecinos. Gratis durante la beta.",
        ),
        "ca": (
            "Prova-ho gratis: munta la teva biblioteca de coses · OIUEEI",
            "Entra amb el teu correu, sense contrasenya, i crea el teu grup per compartir "
            "coses amb els teus amics, la família o els veïns. Gratis durant la beta.",
        ),
    },
}


# The open door and the help page, in each language: a page links to those of its own.
DOOR = dict(map(reversed, POPIN_ADDRESSES))
HELP = dict(map(reversed, FAQ_ADDRESSES))


def _faq(lang):
    return json.loads((hosted_pages.FAQ_DIR / f"{lang}.json").read_text(encoding="utf-8"))


def _alternates(body):
    return dict(re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">', body))


def _versions(page):
    en, es, ca = (f"http://testserver{prefix}/{page}" for prefix in ("", "/es", "/ca"))
    return {"en": en, "es": es, "ca": ca, "x-default": en}


@pytest.fixture
def built(tmp_path, db, settings):
    dist = tmp_path / "frontend" / "dist"
    dist.mkdir(parents=True)
    (dist / "index.html").write_text(HEAD, encoding="utf-8")
    settings.DEPLOYMENT_PAGES = "hosted.pages.pages"
    settings.MAGIC_LINK_BASE_URL = "https://your-domain.test/verify"
    # The instance speaks Spanish: each address still speaks its own language.
    settings.EMAIL_LANGUAGE = "es"
    with override_settings(BASE_DIR=tmp_path):
        yield


def _get(path):
    return Client().get(path, HTTP_HOST="testserver").content.decode()


def _root(body):
    start = body.index('<div id="root">') + len('<div id="root">')
    return body[start : body.rindex("</div>")]


@pytest.mark.parametrize(("path", "lang"), ADDRESSES)
class TestEachAddress:
    def test_has_the_head_of_its_language(self, built, path, lang):
        body = _get(path)
        copy = COPY[lang]

        assert body.startswith(f'<!doctype html><html lang="{lang}"><head>')
        assert f"<title>{escape(copy['title'])}</title>" in body
        assert f'<meta name="description" content="{escape(copy["description"])}">' in body
        assert f'<link rel="canonical" href="http://testserver{path}">' in body

    def test_names_the_three_languages_and_the_default(self, built, path, lang):
        links = re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">', _get(path))

        assert links == [
            ("en", "http://testserver/"),
            ("es", "http://testserver/es"),
            ("ca", "http://testserver/ca"),
            ("x-default", "http://testserver/"),
        ]

    def test_carries_the_text_of_the_page(self, built, path, lang):
        text = _root(_get(path))
        copy = COPY[lang]

        h1 = f"{copy['h1']['lead']} {copy['phrases'][0]}"
        assert f"<h1>{escape(h1)}</h1>" in text
        for heading in (
            copy["waysHeading"],
            copy["commitmentHeading"],
            copy["howHeading"],
            copy["questionsHeading"],
            copy["founder"]["heading"],
        ):
            assert f"<h2>{escape(heading)}</h2>" in text
        assert len(copy["ways"]) == 6
        for way in copy["ways"]:
            assert f"<h3>{escape(way['title'])}</h3><p>{escape(way['text'])}</p>" in text
        for question in copy["questions"]:
            said = escape(question["a"].replace("**", ""))
            assert f"<h3>{escape(question['q'])}</h3><p>{said}" in text
        for paragraph in (copy["commitment"], copy["how"], *copy["founder"]["paragraphs"]):
            assert escape(paragraph) in text
        demos = hosted_pages.DEMOS_PATHS[lang]
        for href in ("/login", demos, DOOR[lang], HELP[lang], "/legal"):
            assert f'<a href="{href}">' in text

    def test_the_thirteen_options_come_between_how_it_works_and_the_details(
        self, built, path, lang
    ):
        text = _root(_get(path))
        copy = COPY[lang]
        control = copy["control"]

        assert [item["letter"] for item in control["items"]] == list("ABCDEFGHIJKLM")
        options = "".join(
            f"<li><strong>{item['letter']}:</strong> {escape(item['text'])}</li>"
            for item in control["items"]
        )
        block = f"<h2>{escape(control['heading'])}</h2><ul>{options}</ul>"
        assert block in text
        assert (
            text.index(escape(copy["how"]))
            < text.index(block)
            < text.index(f"<h2>{escape(copy['detailHeading'])}</h2>")
        )
        assert "<img" not in block

    def test_the_founders_closing_and_signature_are_one_paragraph(self, built, path, lang):
        text = _root(_get(path))
        founder = COPY[lang]["founder"]

        assert len(founder["paragraphs"]) == 1
        assert (
            f"<p><strong>{escape(founder['closing'])}</strong><br>{escape(founder['signature'])}</p>"
        ) in text

    def test_leads_to_the_page_of_each_kind_in_its_language(self, built, path, lang):
        text = _root(_get(path))
        copy = COPY[lang]

        assert f"<h2>{escape(copy['detailHeading'])}</h2>" in text
        for detail, (kind, *paths) in zip(copy["details"], KINDS, strict=True):
            target = paths[("en", "es", "ca").index(lang)]
            assert detail["id"] == kind
            assert (
                f"<p>{escape(detail['text'])}</p>"
                f'<p><a href="{target}">{escape(detail["button"])}</a></p>'
            ) in text

    def test_describes_the_app_in_its_language(self, built, path, lang):
        script = re.search(r'<script type="application/ld\+json">(.*?)</script>', _get(path))
        data = json.loads(script.group(1))

        assert data["@type"] == "WebApplication"
        assert data["inLanguage"] == lang
        assert data["url"] == f"https://your-domain.test{path}"
        assert data["description"] == COPY[lang]["description"]


@pytest.mark.parametrize(("path", "lang"), DEMOS_ADDRESSES)
class TestEachDemosAddress:
    def test_has_the_head_of_its_language(self, built, path, lang):
        body = _get(path)
        copy = DEMOS[lang]

        assert body.startswith(f'<!doctype html><html lang="{lang}"><head>')
        assert f"<title>{escape(copy['title'])}</title>" in body
        assert f'<meta name="description" content="{escape(copy["description"])}">' in body
        assert f'<link rel="canonical" href="http://testserver{path}">' in body

    def test_names_the_three_languages_and_the_default(self, built, path, lang):
        links = re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">', _get(path))

        assert links == [
            ("en", "http://testserver/demos"),
            ("es", "http://testserver/es/demos"),
            ("ca", "http://testserver/ca/demos"),
            ("x-default", "http://testserver/demos"),
        ]

    def test_opens_with_the_short_introduction(self, built, path, lang):
        text = _root(_get(path))
        intro = escape(DEMOS_INTRO[lang])

        assert DEMOS[lang]["intro"] == DEMOS_INTRO[lang]
        assert f"<h1>{escape(DEMOS[lang]['heading'])}</h1><p>{intro}</p>" in text

    def test_carries_the_text_of_the_page_and_the_way_to_each_group(self, built, path, lang):
        text = _root(_get(path))
        copy = DEMOS[lang]

        assert f"<h1>{escape(copy['heading'])}</h1><p>{escape(copy['intro'])}</p>" in text
        for block, label in copy["blocks"].items():
            landing = LANDINGS["pages"][block]["paths"][lang]
            assert f'<h2><a href="{landing}">{escape(label)}</a></h2>' in text
        cards = re.findall(r'<h3>(.*?)</h3><p>(.*?)</p><p><a href="([^"]+)">(.*?)</a></p>', text)
        targets = [
            *("/library/1u1uC1", "/library/l1l1C1", "/library/N3t0C1", "/stall/La1aC1"),
            *("/stall/l0l0C1", "/stall/L3L3C1", "/shed/1u1uRe", "/studio/La1aOb"),
            *("/pool/l0l0Po", "/swap/l1l1Sw"),
        ]
        codes = [group["code"] for block in DEMOS["blocks"] for group in block["groups"]]
        assert cards == [
            (
                escape(copy["cards"][code]["title"]),
                escape(copy["cards"][code]["try"]),
                target,
                escape(copy["cards"][code]["verb"]),
            )
            for code, target in zip(codes, targets, strict=True)
        ]

    def test_lists_the_ten_groups_as_data(self, built, path, lang):
        script = re.search(r'<script type="application/ld\+json">(.*?)</script>', _get(path))
        data = json.loads(script.group(1))

        assert (data["@type"], data["inLanguage"]) == ("ItemList", lang)
        items = data["itemListElement"]
        assert [item["position"] for item in items] == list(range(1, 11))
        assert items[0]["name"] == DEMOS[lang]["cards"]["1u1uC1"]["title"]
        assert items[0]["url"] == "https://your-domain.test/library/1u1uC1"
        assert all("url" in item for item in items)
        assert items[-1]["url"] == "https://your-domain.test/swap/l1l1Sw"


OTHER_H1 = [
    (
        "/book-order-share-swap",
        "Every group shares in its own way: OIUEEI has a model that fits yours.",
    ),
    (
        "/es/reservar-encargar-compartir",
        "Cada grupo comparte a su manera: OIUEEI tiene un modelo para el tuyo.",
    ),
    (
        "/ca/reservar-encarregar-compartir",
        "Cada grup comparteix a la seva manera: OIUEEI té un model per al teu.",
    ),
]


@pytest.mark.parametrize(("path", "h1"), OTHER_H1)
def test_the_page_to_book_order_share_or_swap_says_every_group_has_a_model(built, path, h1):
    text = _root(_get(path))

    assert text.count("<h1>") == 1
    assert f"<h1>{escape(h1)}</h1>" in text


@pytest.mark.parametrize(("path", "lang", "kind"), KIND_ADDRESSES)
class TestEachKindAddress:
    def test_has_the_head_of_its_language(self, built, path, lang, kind):
        body = _get(path)
        copy = LANDINGS["pages"][kind][lang]

        assert body.startswith(f'<!doctype html><html lang="{lang}"><head>')
        assert f"<title>{escape(copy['title'])}</title>" in body
        assert f'<meta name="description" content="{escape(copy["description"])}">' in body
        assert f'<link rel="canonical" href="http://testserver{path}">' in body

    def test_names_the_three_languages_and_the_default(self, built, path, lang, kind):
        links = re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">', _get(path))
        paths = LANDINGS["pages"][kind]["paths"]

        assert links == [
            (key, f"http://testserver{paths[target]}")
            for key, target in (("en", "en"), ("es", "es"), ("ca", "ca"), ("x-default", "en"))
        ]

    def test_opens_with_a_paragraph_under_its_title(self, built, path, lang, kind):
        copy = LANDINGS["pages"][kind][lang]

        assert copy["intro"].strip()
        assert f"<h1>{escape(copy['h1'])}</h1><p>{escape(copy['intro'])}</p>" in _root(_get(path))

    def test_carries_the_text_of_the_page(self, built, path, lang, kind):
        text = _root(_get(path))
        copy = LANDINGS["pages"][kind][lang]
        common = LANDINGS["common"][lang]

        for level, heading in (("h1", copy["h1"]), ("h2", copy["h2"]), ("h2", common["heading"])):
            assert f"<{level}>{escape(heading)}</{level}>" in text
        for item in (*copy["cards"], *common["items"]):
            assert f"<li>{escape(item)}</li>" in text
        asked = {question["id"]: question for question in COPY[lang]["questions"]}
        assert len(copy["questions"]) == {"give": 3, "lend": 7, "other": 4, "orgs": 7}[kind]
        title = copy.get("questionsHeading", COPY[lang]["questionsHeading"])
        assert title == {
            "give": COPY[lang]["questionsHeading"],
            "orgs": ORGS_QUESTIONS[lang],
        }.get(kind, QUESTION_TITLES[lang])
        assert f"<h2>{escape(title)}</h2>" in text
        for question in copy["questions"]:
            question = asked[question["front"]] if "front" in question else question
            said = escape(question["a"].replace("**", ""))
            assert f"<h3>{escape(question['q'])}</h3><p>{said}" in text
        for href in ("/login", hosted_pages.DEMOS_PATHS[lang], DOOR[lang], HELP[lang]):
            assert f'<a href="{href}">' in text

    def test_describes_a_page_and_offers_no_code(self, built, path, lang, kind):
        script = re.search(r'<script type="application/ld\+json">(.*?)</script>', _get(path))
        data = json.loads(script.group(1))

        assert (data["@type"], data["inLanguage"]) == ("WebPage", lang)
        assert data["url"] == f"https://your-domain.test{path}"
        for word in ("license", "isbasedon", "github", "eupl"):
            assert word not in script.group(1).lower()


@pytest.mark.parametrize(
    ("path", "title", "intro"),
    [
        (
            "/for-organisations",
            "Library of things for co-ops and associations · OIUEEI",
            "For co-ops, associations, parents' associations,",
        ),
        (
            "/es/para-entidades",
            "Biblioteca de cosas y recursos para entidades · OIUEEI",
            "Para cooperativas, asociaciones, AFA,",
        ),
        (
            "/ca/per-a-entitats",
            "Biblioteca de coses i recursos per a entitats · OIUEEI",
            "Per a cooperatives, associacions, AFA,",
        ),
    ],
)
def test_the_page_for_organisations_opens_its_cards_with_who_it_is_for(built, path, title, intro):
    body = _get(path)

    assert f"<title>{escape(title)}</title>" in body
    root = _root(body)
    assert re.search(f"</h2><ul><li>{re.escape(escape(intro))}", root)
    assert not re.search(f"</h1><p>{re.escape(escape(intro))}", root)


# What a search engine lists each address under, written out: these words are the decision.
SEARCH_RESULTS = [
    (
        "/for-organisations",
        "Library of things for co-ops and associations · OIUEEI",
        (
            "Co-ops, associations and community centres: share things and "
            "resources with your members, other organisations and the neighbourhood. "
            "No ads, no fees."
        ),
    ),
    (
        "/es/para-entidades",
        "Biblioteca de cosas y recursos para entidades · OIUEEI",
        (
            "Cooperativas, asociaciones, AFA y ateneos: compartid cosas y recursos "
            "con vuestros miembros, otras entidades y el barrio. Sin anuncios ni comisiones."
        ),
    ),
    (
        "/ca/per-a-entitats",
        "Biblioteca de coses i recursos per a entitats · OIUEEI",
        (
            "Cooperatives, associacions, AFA i ateneus: compartiu coses i recursos "
            "amb els vostres membres, altres entitats i el barri. Sense anuncis ni comissions."
        ),
    ),
    (
        "/",
        "Library of things to share among friends · OIUEEI",
        (
            "A website to share things with your people: a library of things, give away, "
            "sell, lend, book or swap. For friends, neighbours and co-ops."
        ),
    ),
    (
        "/es",
        "Biblioteca de cosas para compartir entre amigos · OIUEEI",
        (
            "Una web para compartir cosas con tu gente: biblioteca de cosas, regalar, vender,"
            " prestar, reservar o intercambiar. Para amigos, vecinos y cooperativas."
        ),
    ),
    (
        "/ca",
        "Biblioteca de coses per compartir entre amics · OIUEEI",
        (
            "Una web per compartir coses amb la teva gent: biblioteca de coses, regalar, "
            "vendre, prestar, reservar o intercanviar. Per a amics, veïns i cooperatives."
        ),
    ),
    (
        "/demos",
        "Examples: library of things, stall and swap · OIUEEI",
        (
            "Ten example groups to try without an account: a library of things, a stall, a "
            "swap, a shared van, a bakery taking orders and more."
        ),
    ),
    (
        "/es/demos",
        "Ejemplos: biblioteca de cosas, rastrillo y trueque · OIUEEI",
        (
            "Diez grupos de ejemplo para probar sin cuenta: una biblioteca de cosas, un "
            "rastrillo, un trueque, una furgoneta compartida, un obrador y más."
        ),
    ),
    (
        "/ca/demos",
        "Exemples: biblioteca de coses, paradeta i bescanvi · OIUEEI",
        (
            "Deu grups d'exemple per provar sense compte: una biblioteca de coses, una "
            "paradeta, un bescanvi, una furgoneta compartida, un obrador i més."
        ),
    ),
]


@pytest.mark.parametrize(("path", "title", "description"), SEARCH_RESULTS)
def test_each_address_is_listed_under_what_the_service_does(built, path, title, description):
    body = _get(path)

    assert f"<title>{escape(title)}</title>" in body
    assert f'<meta name="description" content="{escape(description)}">' in body
    assert len(title) <= 60 and len(description) <= 160


def test_no_address_has_a_title_too_short_or_too_long_for_a_search_result():
    """Every page ``DEPLOYMENT_PAGES`` serves, so a new one is held to the same measure."""
    outside = {
        path: page["title"]
        for path, page in hosted_pages.pages("en").items()
        if not 40 <= len(page["title"]) <= 65
    }

    assert outside == {}


@pytest.mark.parametrize(
    ("path", "heading", "first_card"),
    [
        (
            "/",
            "Six ways to share: from a library of things to second-hand",
            "Lend or rent out",
        ),
        (
            "/es",
            "Seis maneras de compartir: de la biblioteca a la segunda mano",
            "Prestar o alquilar",
        ),
        (
            "/ca",
            "Sis maneres de compartir: de la biblioteca de coses a la segona mà",
            "Prestar o llogar",
        ),
    ],
)
def test_the_six_ways_lead_with_the_library(built, path, heading, first_card):
    text = _root(_get(path))

    assert f"<h2>{escape(heading)}</h2><h3>{escape(first_card)}</h3>" in text


@pytest.mark.parametrize(
    ("path", "lang"), ADDRESSES + DEMOS_ADDRESSES + FAQ_ADDRESSES + POPIN_ADDRESSES
)
def test_the_structured_data_offers_the_service_and_not_the_code(built, path, lang):
    scripts = re.findall(r'<script type="application/ld\+json">(.*?)</script>', _get(path))

    assert scripts
    for script in scripts:
        data = json.loads(script)
        assert not {"license", "isBasedOn"} & set(data)
        if data["@type"] == "FAQPage":
            # The answer about who runs the service names its licence, as a fact for the reader;
            # that one mention is allowed and the data still offers no code.
            who = next(e for e in _faq(lang) if e["id"] == "quien")
            item = next(i for i in data["mainEntity"] if i["name"] == who["q"])
            answer = item["acceptedAnswer"]["text"]
            assert answer.count("(EUPL-1.2)") == 1
            item["acceptedAnswer"]["text"] = answer.replace("(EUPL-1.2)", "", 1)
            script = json.dumps(data, ensure_ascii=False)
        for word in ("github", "eupl", "licen"):
            assert word not in script.lower()


@pytest.mark.parametrize(("path", "lang"), FAQ_ADDRESSES)
class TestTheHelpPage:
    def test_has_the_head_of_its_language(self, built, path, lang):
        body = _get(path)
        title, description = HEADS["faq"][lang]

        assert body.startswith(f'<!doctype html><html lang="{lang}"><head>')
        assert f"<title>{escape(title)}</title>" in body
        assert f'<meta name="description" content="{escape(description)}">' in body
        assert _alternates(body) == _versions("faq")

    def test_carries_every_question_under_its_anchor(self, built, path, lang):
        text = _root(_get(path))
        entries = _faq(lang)

        assert f"<h1>{escape(DOORS['faq'][lang]['heading'])}</h1>" in text
        assert re.findall(r'<h2 id="([^"]+)">([^<]*)</h2>', text) == [
            (entry["id"], escape(entry["q"])) for entry in entries
        ]
        for entry in entries:
            plain = re.sub(r"(?m)^- ", "", entry["a"].replace("**", ""))
            shown = re.sub(r"<[^>]+>", "", text)
            assert re.sub(r"\s+", "", escape(plain)) in re.sub(r"\s+", "", shown), entry["id"]
            if link := entry.get("link"):
                target = DOOR[lang] if link["to"] == "/popin" else link["to"]
                assert f'<a href="{target}">{escape(link["label"])}</a>' in text

    def test_writes_no_markdown_out_as_it_is(self, built, path, lang):
        text = _root(_get(path))

        assert "**" not in text
        assert "](" not in text
        assert not re.search(r"(?m)^- |>- ", text)
        assert "<strong>" in text
        assert "<ul><li>" in text

    def test_is_a_list_of_questions_and_answers(self, built, path, lang):
        script = re.search(r'<script type="application/ld\+json">(.*?)</script>', _get(path))
        data = json.loads(script.group(1))

        assert data["@type"] == "FAQPage"
        assert data["inLanguage"] == lang
        assert [item["name"] for item in data["mainEntity"]] == [e["q"] for e in _faq(lang)]
        answers = [item["acceptedAnswer"]["text"] for item in data["mainEntity"]]
        assert all(answers)
        assert not any("**" in answer for answer in answers)

    def test_answers_what_the_app_does_not_do_its_limits_money_notices_and_who_runs_it(
        self, built, path, lang
    ):
        body = _get(path)
        text = _root(body)
        script = re.search(r'<script type="application/ld\+json">(.*?)</script>', body)
        asked = {
            item["name"]: item["acceptedAnswer"]["text"]
            for item in json.loads(script.group(1))["mainEntity"]
        }
        entries = {entry["id"]: entry for entry in _faq(lang)}

        for id_ in NEW_FAQ_IDS:
            entry = entries[id_]
            assert f'<h2 id="{id_}">{escape(entry["q"])}</h2>' in text
            plain = re.sub(r"(?m)^- ", "", entry["a"].replace("**", ""))
            assert asked[entry["q"]] == plain


@pytest.mark.parametrize(("path", "lang"), POPIN_ADDRESSES)
class TestTheOpenDoor:
    def test_has_the_head_and_the_text_of_its_language(self, built, path, lang):
        body = _get(path)
        title, description = HEADS["popin"][lang]
        form = DOORS["popin"][lang]["form"]

        assert body.startswith(f'<!doctype html><html lang="{lang}"><head>')
        assert f"<title>{escape(title)}</title>" in body
        assert f'<meta name="description" content="{escape(description)}">' in body
        assert _alternates(body) == _versions("popin")
        text = _root(body)
        assert f"<h1>{escape(form['title'])}</h1>" in text
        assert f"<p>{escape(form['description'])}</p>" in text
        assert f'<a href="{HELP[lang]}">{escape(form["faqLink"])}</a>' in text

    def test_offers_the_service_and_not_the_code(self, built, path, lang):
        script = re.search(r'<script type="application/ld\+json">(.*?)</script>', _get(path))
        data = json.loads(script.group(1))

        assert data["@type"] == "WebPage"
        assert data["url"] == f"https://your-domain.test{path}"
        assert not {"license", "isBasedOn"} & set(data)


def test_an_answer_cannot_write_its_own_markup():
    entry = {
        "id": 'a"b',
        "q": "<b>q</b>",
        "a": "<script>x</script> **<i>**\n\n- <img>",
        "link": {"to": '/x"y', "label": "<u>"},
    }

    body = hosted_pages._faq_body({"heading": "<h>"}, [entry], "en")

    for tag in ("<script", "<img", "<i>", "<u>", "<b>", "<h>"):
        assert tag not in body
    assert 'id="a&quot;b"' in body
    assert 'href="/x&quot;y"' in body
    assert "<strong>&lt;i&gt;</strong>" in body


@pytest.mark.parametrize("lang", ["en", "es", "ca"])
def test_a_group_closed_to_visitors_leads_to_the_door_of_the_language(lang):
    assert hosted_pages._target({"open": False}, lang) == DOOR[lang]


@pytest.mark.parametrize(
    ("path", "lang"),
    ADDRESSES + DEMOS_ADDRESSES + FAQ_ADDRESSES[1:] + [(p, lang) for p, lang, _ in KIND_ADDRESSES],
)
def test_no_page_in_spanish_or_catalan_links_to_the_plain_help_page_or_door(built, path, lang):
    text = _root(_get(path))

    if lang != "en":
        assert 'href="/faq"' not in text
        assert 'href="/popin"' not in text


ALL_PAGES = [
    *ADDRESSES,
    *DEMOS_ADDRESSES,
    *[(path, lang) for path, lang, _kind in KIND_ADDRESSES],
    *FAQ_ADDRESSES,
    *POPIN_ADDRESSES,
    *CONTRIBUTING_ADDRESSES,
]


@pytest.mark.parametrize(("path", "lang"), ALL_PAGES)
def test_every_page_shows_the_share_image_of_its_language(built, path, lang):
    body = _get(path)
    image = f"http://testserver/static/share-images/oiueei-share-{lang}.png"

    assert f'<meta property="og:image" content="{image}">' in body
    assert '<meta property="og:image:width" content="1200">' in body
    assert '<meta property="og:image:height" content="630">' in body
    assert (
        f'<meta property="og:image:alt" content="{escape(hosted_pages.SHARE_ALT[lang])}">' in body
    )
    assert '<meta name="twitter:card" content="summary_large_image">' in body


@pytest.mark.parametrize("lang", ["en", "es", "ca"])
def test_the_share_image_exists_and_is_a_1200_by_630_png(lang):
    file = hosted_pages.CONTENT.parents[2] / "public" / "share-images" / f"oiueei-share-{lang}.png"
    header = file.read_bytes()[:24]

    assert header[:8] == b"\x89PNG\r\n\x1a\n"
    assert int.from_bytes(header[16:20], "big") == 1200
    assert int.from_bytes(header[20:24], "big") == 630


NOT_THE_FRONT = [
    *DEMOS_ADDRESSES,
    *[(path, lang) for path, lang, _kind in KIND_ADDRESSES],
    *FAQ_ADDRESSES,
    *POPIN_ADDRESSES,
    *CONTRIBUTING_ADDRESSES,
]


@pytest.mark.parametrize(("path", "lang"), NOT_THE_FRONT)
def test_every_other_page_links_to_the_front_page_of_its_language(built, path, lang):
    front = hosted_pages.PATHS[lang]

    assert f'<a href="{front}">OIUEEI</a>' in _root(_get(path))


def test_about_serves_the_front_page_and_names_it_as_its_canonical(built):
    body = _get("/about")
    front = _get("/")

    assert '<link rel="canonical" href="http://testserver/">' in body
    assert "hreflang" not in body
    assert _root(body) == _root(front)
    assert f"<title>{escape(COPY['en']['title'])}</title>" in body
    assert '<meta property="og:image" content="http://testserver/static/share-images/' in body


@pytest.mark.parametrize(("path", "lang"), CONTRIBUTING_ADDRESSES)
class TestContributing:
    def test_has_the_head_of_its_language(self, built, path, lang):
        body = _get(path)
        title = {
            "en": "Contribute to OIUEEI: an open-source library of things",
            "es": "Colabora con OIUEEI: biblioteca de cosas de código abierto",
            "ca": "Col·labora amb OIUEEI: biblioteca de coses de codi obert",
        }[lang]

        assert f"<title>{escape(title)}</title>" in body
        assert f'<html lang="{lang}">' in body
        assert f'<link rel="canonical" href="http://testserver{path}">' in body
        assert _alternates(body) == {
            "en": "http://testserver/contributing",
            "es": "http://testserver/es/colabora",
            "ca": "http://testserver/ca/col-labora",
            "x-default": "http://testserver/contributing",
        }

    def test_says_its_text_in_the_page_with_one_h1_and_three_h2(self, built, path, lang):
        text = _root(_get(path))
        copy = CONTRIBUTING[lang]

        assert text.count("<h1>") == 1
        assert f"<h1>{escape(copy['heading'])}</h1>" in text
        assert text.count("<h2>") == 3
        for heading in ("helpHeading", "codeHeading", "writeHeading"):
            assert f"<h2>{escape(copy[heading])}</h2>" in text
        assert len(copy["help"]) == 6
        for point in copy["help"]:
            assert f"<li>{escape(point)}</li>" in text
        for key in ("code", "writeIntro"):
            assert f"<p>{escape(copy[key])}</p>" in text

    def test_has_no_paragraph_of_introduction_under_the_title(self, built, path, lang):
        text = _root(_get(path))

        assert "intro" not in CONTRIBUTING[lang]
        assert re.search(r"</h1><h2>", text)
        assert not re.search(r"</h1><p>", text)

    def test_opens_its_boxes_with_the_one_that_says_it_is_open_source(self, built, path, lang):
        copy = CONTRIBUTING[lang]

        assert copy["help"][0] == OPEN_SOURCE_BOX[lang]
        assert f"<ul><li>{escape(OPEN_SOURCE_BOX[lang])}</li>" in _root(_get(path))


OPEN_SOURCE_BOX = {
    "es": (
        "OIUEEI es de código abierto (EUPL-1.2). "
        "Si te apetece que funcione mejor, colabora: hay sitio para ti."
    ),
    "en": (
        "OIUEEI is open source (EUPL-1.2). "
        "If you would like it to work better, get involved: there is room for you."
    ),
    "ca": (
        "OIUEEI és de codi obert (EUPL-1.2). "
        "Si vols que funcioni millor, col·labora: hi ha lloc per a tu."
    ),
}


DEMOS_INTRO = {
    "es": (
        "¿Quieres echar un vistazo antes de crear tu grupo? Estos son grupos de ejemplo: "
        "sus cosas y sus personas son inventadas."
    ),
    "en": (
        "Want to look around before you create your group? These are example groups: "
        "their things and their people are made up."
    ),
    "ca": (
        "Vols fer-hi un cop d'ull abans de crear el teu grup? Aquests són grups d'exemple: "
        "les seves coses i les seves persones són inventades."
    ),
}


@pytest.mark.parametrize(("path", "lang"), ADDRESSES)
def test_the_front_page_links_to_contributing_at_the_end_of_its_commitment(built, path, lang):
    target = dict(map(reversed, CONTRIBUTING_ADDRESSES))[lang]
    label = f"{CONTRIBUTING[lang]['link']} →"

    assert (
        f'{escape(COPY[lang]["commitment"])} <a href="{target}">{escape(label)}</a></p>'
        in _root(_get(path))
    )


NEWS_FORMS = {
    "en": "https://tally.so/r/WJAx2L",
    "es": "https://tally.so/r/gb52KN",
    "ca": "https://tally.so/r/RWzEWv",
}


@pytest.mark.parametrize(("path", "lang"), ADDRESSES)
def test_the_front_page_ends_with_the_news_form_on_tally(built, path, lang):
    news = COPY[lang]["news"]
    text = _root(_get(path))

    assert news["form"] == NEWS_FORMS[lang]
    assert (
        f"<h2>{escape(news['heading'])}</h2><p>{escape(news['text'])}</p>"
        f'<p><a href="{news["form"]}">{escape(news["button"])}</a></p></main>'
    ) in text
    # After the founder's note.
    assert text.index(escape(COPY[lang]["founder"]["signature"])) < text.index(news["form"])


def test_the_news_list_lives_on_tally_not_in_this_deployment():
    import hosted.models

    assert not hasattr(hosted.models, "NewsSubscriber")
    assert not list((Path(hosted_pages.__file__).parent / "migrations").glob("*news*"))


def test_contributing_is_in_the_sitemap_but_not_promoted(built):
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    tree = ElementTree.fromstring(Client().get("/sitemap.xml", HTTP_HOST="testserver").content)
    locations = [url.find("s:loc", ns).text for url in tree]
    llms = Client().get("/llms.txt", HTTP_HOST="testserver").content.decode()

    for path, _lang in CONTRIBUTING_ADDRESSES:
        assert f"http://testserver{path}" in locations
        assert path not in llms
        # No other page of the site names it: the front page's commitment is the one link.
        for other, _ in [*FAQ_ADDRESSES, *POPIN_ADDRESSES, *DEMOS_ADDRESSES]:
            assert f'href="{path}"' not in _root(_get(other))


def test_about_is_not_in_the_sitemap(built):
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    tree = ElementTree.fromstring(Client().get("/sitemap.xml", HTTP_HOST="testserver").content)
    locations = [url.find("s:loc", ns).text for url in tree]

    assert "http://testserver/" in locations
    assert "http://testserver/about" not in locations


def test_the_sitemap_lists_each_with_its_versions(built):
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "x": "http://www.w3.org/1999/xhtml"}
    tree = ElementTree.fromstring(Client().get("/sitemap.xml", HTTP_HOST="testserver").content)
    urls = {url.find("s:loc", ns).text: url.findall("x:link", ns) for url in tree}

    kinds = [landing["paths"] for landing in LANDINGS["pages"].values()]
    assert len(kinds) == 4
    doors = [door["paths"] for door in DOORS.values()]
    for paths in (
        hosted_pages.PATHS,
        hosted_pages.DEMOS_PATHS,
        *kinds,
        *doors,
        CONTRIBUTING["paths"],
    ):
        for path in paths.values():
            links = urls[f"http://testserver{path}"]
            assert {link.get("hreflang"): link.get("href") for link in links} == {
                lang: f"http://testserver{target}"
                for lang, target in {**paths, "x-default": paths["en"]}.items()
            }


def test_production_names_it_and_the_deploy_check_accepts_it(settings):
    named = _production_settings().DEPLOYMENT_PAGES

    assert named == "hosted.pages.pages"
    settings.DEPLOYMENT_PAGES = named
    assert check_deployment_pages(None) == []
