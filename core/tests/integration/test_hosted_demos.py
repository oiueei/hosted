"""``/demos``: where the old address leads, and that its cards name groups the demo has.

The page is painted by the SPA from ``deployment/content/demos.json``; the groups in it are
the ones ``seed_demo`` makes.
"""

import json
from pathlib import Path

import pytest
from django.conf import settings
from django.test import Client, override_settings

from core.management.commands.seed_demo import load_seed_data
from core.tests.unit.test_production_origins import _production_settings

CONTENT = json.loads(
    (Path(settings.BASE_DIR) / "frontend/src/deployment/content/demos.json").read_text("utf-8")
)
GROUPS = [group for block in CONTENT["blocks"] for group in block["groups"]]


@pytest.mark.parametrize("path", ["/welcome", "/welcome/"])
@override_settings(ROOT_URLCONF="hosted.moved_urls")
def test_the_old_address_of_the_examples_is_a_permanent_redirect(db, path):
    response = Client().get(f"{path}?utm=qr", HTTP_HOST="testserver")

    assert response.status_code == 301
    assert response["Location"] == "/demos?utm=qr"


def test_production_mounts_it_ahead_of_the_app():
    assert "hosted.moved_urls" in _production_settings().DEPLOYMENT_URLCONFS


@pytest.mark.parametrize("lang", ["en", "es", "ca"])
def test_every_card_names_a_group_the_demo_makes_as_it_makes_it(lang):
    seeded = {c["code"]: c for c in load_seed_data(lang).COLLECTIONS}

    assert len(GROUPS) == 10
    for group in GROUPS:
        collection = seeded[group["code"]]
        assert group["kind"] == collection["kind"]
        # Only a public group is linked to itself: a stranger cannot read any other.
        assert group["open"] == (collection.get("visibility") == "PUBLIC")
        headline = collection["headline"]
        headline = json.loads(headline) if isinstance(headline, str) else headline
        assert CONTENT[lang]["cards"][group["code"]]["title"] == headline[lang].removeprefix(
            "DEMO · "
        )
