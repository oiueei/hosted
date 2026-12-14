"""``/llms.txt``: the short account of this deployment that AI assistants read."""

import re
from urllib.parse import urlsplit

import pytest
from django.test import Client

ROOT = "https://your-domain.test"


@pytest.fixture
def deployed(db, settings):
    settings.DEPLOYMENT_PAGES = "hosted.pages.pages"
    settings.MAGIC_LINK_BASE_URL = f"{ROOT}/verify"


def _links(text):
    return re.findall(r"\]\(([^)]+)\)", text)


def test_it_is_plain_markdown_that_caches_and_asks_the_database_nothing(
    deployed, django_assert_num_queries
):
    with django_assert_num_queries(0):
        response = Client().get("/llms.txt")

    assert response.status_code == 200
    assert response["Content-Type"] == "text/plain; charset=utf-8"
    assert "max-age=" in response["Cache-Control"]
    text = response.content.decode()
    assert text.startswith("# OIUEEI\n\n> A website to share things with the people you trust:")
    assert f"- [Home]({ROOT}/) · [En español]({ROOT}/es) · [En català]({ROOT}/ca)\n" in text


def test_every_link_is_an_address_the_sitemap_lists(deployed):
    client = Client()
    sitemap = client.get("/sitemap.xml").content.decode()
    listed = {urlsplit(url).path for url in re.findall(r"<loc>([^<]+)</loc>", sitemap)}

    links = _links(client.get("/llms.txt").content.decode())

    assert len(links) == 11
    assert f"{ROOT}/for-organisations" in links
    assert all(link.startswith(f"{ROOT}/") for link in links)
    # /legal is in the sitemap too: it is one of the product's own two.
    assert [urlsplit(link).path for link in links if urlsplit(link).path not in listed] == []
