"""IndexNow: the key this deployment serves, and the notice it sends Bing and others."""

import re
from io import StringIO
from unittest.mock import Mock, patch

import pytest
import requests
from django.core.management import CommandError, call_command
from django.test import Client

from core.models import Collection, Thing, User

KEY = "0123456789abcdef0123456789abcdef"
ROOT = "https://testserver"
POST = "hosted.management.commands.ping_indexnow.requests.post"


@pytest.fixture
def deployed(db, settings):
    settings.DEPLOYMENT_PAGES = "hosted.pages.pages"
    settings.MAGIC_LINK_BASE_URL = f"{ROOT}/verify"
    settings.INDEXNOW_KEY = KEY


def _listed_group():
    owner = User.objects.create(code="OWN001", email="owner@your-domain.test", name="Owner")
    group = Collection.objects.create(
        code="GRP001",
        owner=owner,
        headline="Listed",
        visibility="PUBLIC",
        search_listed=True,
    )
    thing = Thing.objects.create(code="THG001", owner=owner, headline="Drill", type="GIFT_THING")
    group.things.add(thing)


def _sitemap():
    body = Client().get("/sitemap.xml", secure=True).content.decode()
    return re.findall(r"<loc>([^<]+)</loc>", body)


def _ping(*args, status=200):
    out = StringIO()
    with patch(POST, return_value=Mock(status_code=status)) as post:
        call_command("ping_indexnow", *args, stdout=out)
    return post, out.getvalue()


def test_the_key_is_served_under_its_own_name(deployed, django_assert_num_queries):
    with django_assert_num_queries(0):
        response = Client().get(f"/{KEY}.txt")

    assert response.status_code == 200
    assert response["Content-Type"] == "text/plain; charset=utf-8"
    assert response.content.decode() == KEY


def test_no_other_name_answers_with_it(deployed):
    response = Client().get(f"/{'f' * 32}.txt")

    assert response.status_code == 404
    assert KEY not in response.content.decode()


def test_without_a_key_there_is_no_file(deployed, settings):
    settings.INDEXNOW_KEY = ""

    assert Client().get(f"/{KEY}.txt").status_code == 404


def test_the_other_text_files_are_still_answered(deployed):
    client = Client()

    assert client.get("/robots.txt").content.decode().startswith("User-agent: *")
    assert client.get("/llms.txt").content.decode().startswith("# OIUEEI")


def test_it_sends_exactly_what_the_sitemap_lists(deployed):
    _listed_group()

    post, out = _ping()

    listed = _sitemap()
    assert f"{ROOT}/stall/GRP001/things/THG001" in listed
    post.assert_called_once_with(
        "https://api.indexnow.org/indexnow",
        json={
            "host": "testserver",
            "key": KEY,
            "keyLocation": f"{ROOT}/{KEY}.txt",
            "urlList": listed,
        },
        timeout=10,
    )
    assert "200" in out


def test_accepted_is_success_too(deployed):
    _, out = _ping(status=202)

    assert "202" in out


def test_a_dry_run_prints_the_addresses_and_sends_nothing(deployed):
    post, out = _ping("--dry-run")

    post.assert_not_called()
    assert out.splitlines()[: len(_sitemap())] == _sitemap()


@pytest.mark.parametrize("status", [400, 403, 422, 429, 500])
def test_a_refusal_ends_in_an_error_that_says_which(deployed, status):
    with pytest.raises(CommandError, match=str(status)):
        _ping(status=status)


def test_a_network_failure_ends_in_an_error(deployed):
    with patch(POST, side_effect=requests.ConnectionError("unreachable")):
        with pytest.raises(CommandError, match="unreachable"):
            call_command("ping_indexnow", stdout=StringIO())


@pytest.mark.parametrize("key", ["", "not-a-key"])
def test_without_a_usable_key_it_says_so_and_sends_nothing(deployed, settings, key):
    settings.INDEXNOW_KEY = key

    with patch(POST) as post, pytest.raises(CommandError, match="INDEXNOW_KEY"):
        call_command("ping_indexnow", stdout=StringIO())

    post.assert_not_called()
