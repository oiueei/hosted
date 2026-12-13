"""The front page as a search engine reads it: ``/``, ``/es`` and ``/ca``.

``hosted.pages`` gives each address its own head and text from the file the SPA paints the
page from; ``core.services.link_preview`` serves them.
"""

import json
import re
from html import escape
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
COPY = json.loads(hosted_pages.COPY_FILE.read_text(encoding="utf-8"))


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

        h1 = f"{copy['h1']['lead']} {copy['phrases'][0]} {copy['h1']['tail']}"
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
            assert f"<h3>{escape(question['q'])}</h3><p>{escape(question['a'])}" in text
        for paragraph in (copy["commitment"], copy["how"], *copy["founder"]["paragraphs"]):
            assert escape(paragraph) in text
        for href in ("/login", "/welcome", "/popin", "/faq", "/legal"):
            assert f'<a href="{href}">' in text

    def test_describes_the_app_in_its_language(self, built, path, lang):
        script = re.search(r'<script type="application/ld\+json">(.*?)</script>', _get(path))
        data = json.loads(script.group(1))

        assert data["@type"] == "WebApplication"
        assert data["inLanguage"] == lang
        assert data["url"] == f"https://your-domain.test{path}"
        assert data["description"] == COPY[lang]["description"]


def test_the_sitemap_lists_the_three_with_their_versions(built):
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "x": "http://www.w3.org/1999/xhtml"}
    tree = ElementTree.fromstring(Client().get("/sitemap.xml", HTTP_HOST="testserver").content)
    urls = {url.find("s:loc", ns).text: url.findall("x:link", ns) for url in tree}

    for path, _lang in ADDRESSES:
        links = urls[f"http://testserver{path}"]
        assert {link.get("hreflang"): link.get("href") for link in links} == {
            "en": "http://testserver/",
            "es": "http://testserver/es",
            "ca": "http://testserver/ca",
            "x-default": "http://testserver/",
        }


def test_production_names_it_and_the_deploy_check_accepts_it(settings):
    named = _production_settings().DEPLOYMENT_PAGES

    assert named == "hosted.pages.pages"
    settings.DEPLOYMENT_PAGES = named
    assert check_deployment_pages(None) == []
