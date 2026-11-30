"""This deployment's growth lines, and where each recipient is sent from them.

**Tests code that is not in the standalone.** What it protects: a line in an email
sends its reader to the form of the kind it talks about, and never to the retired
"request access" pages. The door is open, so every recipient (an account, or an address
with no account) goes the same way.
"""

import pytest
from django.core import mail
from django.db import connection
from django.test import override_settings
from django.test.utils import CaptureQueriesContext

from core.services import email_service
from hosted import viral

PICK = "hosted.viral.pick_line"

# Where each line (1-15, in the order they are written) sends everybody: the door is open,
# so a line goes to the form of the kind it talks about, and the one about no kind in
# particular to the chooser.
EVERYONE = {
    1: "/stall/new",
    2: "/stall/new",
    3: "/stall/new",
    4: "/stall/new",
    5: "/stall/new",
    6: "/stall/new",
    7: "/library/new",
    8: "/library/new",
    9: "/library/new",
    10: "/shed/new",
    11: "/shed/new",
    12: "/shed/new",
    13: "/stall/new",
    14: "/library/new",
    15: "/new",
}


@pytest.fixture(autouse=True)
def hosted_policy(settings):
    settings.CREATOR_POLICY = "hosted.policy.HostedCreatorPolicy"


@pytest.fixture
def every_line(monkeypatch):
    """Walk the fifteen lines in order, one call each, instead of at random."""

    def walk(user, lang="es"):
        paths = []
        for index in range(len(viral.LINES)):
            monkeypatch.setattr(viral.random, "choice", lambda seq, i=index: seq[i])
            # A fresh object per line: the policy keeps its answer on the user, and
            # these cases are about the answer, not about reusing it.
            paths.append(viral.pick_line(user, lang)["path"])
        return paths

    return walk


class TestTheLines:
    def test_the_three_languages_have_the_same_fifteen_lines_in_the_same_order(self):
        assert len(viral.LINES) == 15
        for line in viral.LINES:
            assert set(line) == {"need", "es", "ca", "en"}
            assert set(line["need"]) == {"kind"}
            for lang in viral.LANGS:
                assert line[lang]["text"].strip()
                assert line[lang]["cta"].strip()

    def test_the_needs_are_the_kind_each_line_talks_about(self):
        kinds = [line["need"]["kind"] for line in viral.LINES]
        assert kinds == (
            ["STALL"] * 6 + ["LIBRARY"] * 3 + ["SHED"] * 3 + ["STALL", "LIBRARY"] + [None]
        )


@pytest.mark.django_db
class TestWhereEachRecipientIsSent:
    def test_an_account_is_sent_to_the_form_of_what_the_line_talks_about(self, user, every_line):
        assert dict(enumerate(every_line(user), start=1)) == EVERYONE

    def test_nobody_is_sent_to_a_retired_access_page(self, user, every_line):
        assert not any(path.startswith("/access") for path in every_line(user))

    def test_an_address_with_no_account_is_sent_the_same_way(self, every_line):
        assert dict(enumerate(every_line(None), start=1)) == EVERYONE

    @pytest.mark.parametrize("index", [6, 7, 8, 13])
    def test_lending_and_renting_are_one_library(self, user, monkeypatch, index):
        monkeypatch.setattr(viral.random, "choice", lambda seq: seq[index])

        assert viral.pick_line(user, "es")["path"] == "/library/new"

    @pytest.mark.parametrize("index", [5, 12])
    def test_a_community_stall_is_just_a_stall(self, user, monkeypatch, index):
        monkeypatch.setattr(viral.random, "choice", lambda seq: seq[index])

        assert viral.pick_line(user, "es")["path"] == "/stall/new"

    def test_a_kind_the_policy_withholds_sends_to_the_chooser_not_to_a_retired_page(
        self, user, monkeypatch, settings
    ):
        """Should a deployment ever withhold a kind again, the line must not name a form
        that would refuse the reader."""
        from core.services.creator_policy import Capabilities

        monkeypatch.setattr(viral.random, "choice", lambda seq: seq[7])
        monkeypatch.setattr(
            viral,
            "capabilities_for",
            lambda u: Capabilities(collection_modes=("PROPRIETARY",), thing_types=("GIFT_THING",)),
        )

        assert viral.pick_line(user, "es")["path"] == "/new"

    def test_capabilities_are_resolved_once_per_line(self, user, monkeypatch):
        calls = []
        real = viral.capabilities_for
        monkeypatch.setattr(viral, "capabilities_for", lambda u: calls.append(u) or real(u))

        viral.pick_line(user, "es")

        assert len(calls) == 1

    def test_an_address_with_no_account_costs_no_query(self, django_assert_num_queries):
        with django_assert_num_queries(0):
            viral.pick_line(None, "es")


@pytest.mark.django_db
class TestTheLanguage:
    def test_catalan_gets_catalan_text(self, user, monkeypatch):
        monkeypatch.setattr(viral.random, "choice", lambda seq: seq[0])

        line = viral.pick_line(user, "ca")

        assert line["text"].startswith("Renoves l'armari?")
        assert line["cta"] == "Comença aquí"

    def test_english_gets_english_text(self, user, monkeypatch):
        monkeypatch.setattr(viral.random, "choice", lambda seq: seq[0])

        assert viral.pick_line(user, "en")["cta"] == "Start here"

    def test_a_language_this_deployment_does_not_write_gets_spanish(self, user, monkeypatch):
        monkeypatch.setattr(viral.random, "choice", lambda seq: seq[0])

        line = viral.pick_line(user, "pt")

        assert line["cta"] == "Empieza aquí"


@pytest.mark.django_db
class TestInARealEmail:
    def _send(self, address, lang="en"):
        mail.outbox.clear()
        email_service.send_magic_link_email(address, "http://localhost:5173/verify/tok", lang=lang)
        return mail.outbox[0].body, mail.outbox[0].alternatives[0][0]

    def test_the_magic_link_carries_the_line_and_its_form(self, user, monkeypatch):
        monkeypatch.setattr(viral.random, "choice", lambda seq: seq[7])  # rent out from a library

        with override_settings(VIRAL_LINE_PROVIDER=PICK):
            plain, html = self._send(user.email)

        base = email_service._frontend_base_url()
        assert viral.LINES[7]["en"]["text"] in plain
        assert f"{viral.LINES[7]['en']['cta']}: {base}/library/new" in plain
        assert f'href="{base}/library/new"' in html

    def test_the_line_costs_a_send_at_most_one_query(self, user, monkeypatch):
        with CaptureQueriesContext(connection) as without:
            self._send(user.email)
        monkeypatch.setattr(viral.random, "choice", lambda seq: seq[7])
        with override_settings(VIRAL_LINE_PROVIDER=PICK):
            with CaptureQueriesContext(connection) as with_provider:
                self._send(user.email)

        assert len(with_provider) <= len(without) + 1
