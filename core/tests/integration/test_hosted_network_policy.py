"""A network is open here like any other mode, and the old approval email still names it.

**Tests code that is not in the standalone** (see `test_hosted_popin.py` for why the
file sits here). A NETWORK puts several entities' lending under one roof; during the beta
any account opens one. The approval email the operator could send from the dormant
vetting table still lists what opens, networks included, in the three languages.
"""

import pytest
from django.core import mail
from rest_framework import status

from core.models import Collection
from core.services.creator_policy import capabilities_for
from hosted import email_texts
from hosted.models import CreatorValidation


@pytest.fixture(autouse=True)
def hosted_policy(settings):
    settings.CREATOR_POLICY = "hosted.policy.HostedCreatorPolicy"


@pytest.mark.django_db
class TestWhoMayOpenANetwork:
    def test_any_account_has_the_mode(self, user):
        assert Collection.Mode.NETWORK in capabilities_for(user).collection_modes

    def test_any_account_opens_one(self, authenticated_client):
        res = authenticated_client.post(
            "/api/v1/collections/",
            {
                "headline": "Xarxa del barri",
                "mode": "NETWORK",
                "kind": "LIBRARY",
                "allowed_thing_types": ["LEND_THING", "RENT_THING"],
            },
            format="json",
        )

        assert res.status_code == status.HTTP_201_CREATED
        assert Collection.objects.filter(mode=Collection.Mode.NETWORK).count() == 1


class TestTheWordsThatNameIt:
    """The approval email lists what opens; a network is one of the things."""

    @pytest.mark.parametrize(
        ("lang", "word"), [("en", "network"), ("es", "redes"), ("ca", "xarxes")]
    )
    def test_the_approval_names_networks_in_each_language(self, lang, word):
        texts = email_texts.TEXTS[lang]

        assert word in texts["approved_body"]
        assert word in texts["approved_plain"]

    @pytest.mark.django_db
    def test_the_email_the_operator_sends_says_it(self, user):
        from hosted.emails import send_creator_validation_decision_email

        user.language = "ca"
        user.save(update_fields=["language"])
        row = CreatorValidation.objects.create(
            user=user, who="x" * 25, intent="y" * 25, status=CreatorValidation.Status.APPROVED
        )
        mail.outbox.clear()

        send_creator_validation_decision_email(row)

        assert "xarxes" in mail.outbox[0].body
