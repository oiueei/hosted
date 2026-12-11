"""Who may create what on this deployment — the `hosted` app's policy.

**Tests code that is not in the standalone** (see `test_hosted_popin.py` for why
the file sits here). During the beta the door is open: any account opens any
kind of collection in any mode and offers a thing under any verb, with nothing
to ask for. What it protects, in the order it matters:

**Nothing is withheld.** If a mode, a kind or a verb quietly stopped being
offered, the deployment would be closing a door it announced as open and nothing
would look wrong.

**Nobody is sent to ask.** There is no `request_url` anywhere: a notice that
says "ask for permission" with nowhere to ask is the failure of a half-closed
door.

**A past vetting changes nothing.** `CreatorValidation` stays in the database,
unread: a rejected or pending row must not narrow what somebody can do.

**It never contradicts itself.** `GET /auth/me/` and the create endpoints are
computed from one `capabilities()` call, so what the UI offers is what the API
accepts. That equality is asserted across both endpoints rather than assumed.
"""

import pytest
from django.contrib.auth.models import AnonymousUser
from rest_framework import status

from core.models import Collection, Thing
from core.models.collection import KIND_MODES, kind_for_thing_type
from hosted.models import CreatorValidation
from hosted.policy import HostedCreatorPolicy

POLICY = "hosted.policy.HostedCreatorPolicy"


@pytest.fixture(autouse=True)
def hosted_policy(settings):
    """This deployment's policy, on for every test in this file.

    It is deliberately **not** set in `config/settings/development.py`: the whole
    upstream suite runs on those settings, and the product's own tests must not
    assert this deployment's rules instead of OIUEEI's. Production sets it; here
    each test asks for it.
    """
    settings.CREATOR_POLICY = POLICY


# Where a thing is created is where its verb comes from: the kind of the collection
# and the price (no price gives or lends, a price sells or rents out). So each test
# creates the thing in a collection of the kind its verb belongs to, with the price
# that verb needs.
PAID_VERBS = ("SELL_THING", "RENT_THING")


def thing_in_its_own_collection(client, owner, thing_type, headline, **extra):
    collection = Collection.objects.create(
        owner=owner,
        headline=f"Home of {headline}",
        kind=kind_for_thing_type(thing_type),
    )
    body = {
        "type": thing_type,
        "headline": headline,
        "thumbnail": "img/x",
        "collection_code": collection.code,
        **extra,
    }
    if thing_type in PAID_VERBS:
        body["fee"] = "5.00"
    return client.post("/api/v1/things/", body, format="json")


@pytest.mark.django_db
class TestAnAccountWithNoRequestBehindIt:
    @pytest.mark.parametrize("kind", list(KIND_MODES))
    def test_it_opens_a_collection_of_any_kind(self, authenticated_client, kind):
        response = authenticated_client.post(
            "/api/v1/collections/",
            {"headline": f"Open {kind}", "mode": KIND_MODES[kind][0], "kind": kind},
            format="json",
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["kind"] == kind

    @pytest.mark.parametrize("mode", ["COMMUNITY", "NETWORK"])
    def test_it_opens_a_collection_in_any_mode(self, authenticated_client, mode):
        body = {"headline": f"Open {mode}", "mode": mode, "kind": "LIBRARY"}
        if mode == "NETWORK":
            body["allowed_thing_types"] = ["LEND_THING", "RENT_THING"]
        response = authenticated_client.post("/api/v1/collections/", body, format="json")

        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["mode"] == mode

    @pytest.mark.parametrize("thing_type", ["GIFT_THING", "SELL_THING", "LEND_THING", "RENT_THING"])
    def test_it_offers_a_thing_under_any_verb(self, authenticated_client, user, thing_type):
        response = thing_in_its_own_collection(authenticated_client, user, thing_type, "A thing")

        assert response.status_code == status.HTTP_201_CREATED, thing_type

    def test_me_advertises_everything_and_nowhere_to_ask(self, authenticated_client):
        response = authenticated_client.get("/api/v1/auth/me/")

        assert response.data["capabilities"] == {
            "collection_modes": list(Collection.Mode.values),
            "thing_types": list(Thing.Type.values),
            "collection_kinds": list(Collection.Kind.values),
            "request_url": None,
            "co_owners_enabled": True,
        }

    @pytest.mark.parametrize("past_status", ["PENDING", "REJECTED"])
    def test_a_request_that_was_never_approved_narrows_nothing(
        self, authenticated_client, user, past_status
    ):
        """The old vetting table is unread: what a row says is not what decides."""
        CreatorValidation.objects.create(
            user=user, who="Someone", intent="Something", status=past_status
        )

        response = authenticated_client.post(
            "/api/v1/collections/",
            {"headline": "Mercadillo", "mode": "COMMUNITY", "kind": "STALL"},
            format="json",
        )

        assert response.status_code == status.HTTP_201_CREATED
        capabilities = authenticated_client.get("/api/v1/auth/me/").data["capabilities"]
        assert capabilities["request_url"] is None


@pytest.mark.django_db
class TestTheAdvertisedListIsTheAcceptedList:
    """One `capabilities()` call feeds both endpoints; hold them to it."""

    def test_every_advertised_verb_is_accepted(self, authenticated_client, user):
        advertised = authenticated_client.get("/api/v1/auth/me/").data["capabilities"]

        for index, thing_type in enumerate(advertised["thing_types"]):
            # RESERVE_THING has a structural rule the policy doesn't express (it can
            # only be created in a reservations collection); its happy path is in
            # core/tests/integration/test_reservations.py.
            if thing_type == "RESERVE_THING":
                continue
            response = thing_in_its_own_collection(
                authenticated_client, user, thing_type, f"Thing {index}"
            )
            assert response.status_code == status.HTTP_201_CREATED, thing_type

    def test_every_advertised_kind_can_be_created(self, authenticated_client):
        advertised = authenticated_client.get("/api/v1/auth/me/").data["capabilities"]

        for kind in advertised["collection_kinds"]:
            response = authenticated_client.post(
                "/api/v1/collections/",
                {"headline": f"Open {kind}", "mode": KIND_MODES[kind][0], "kind": kind},
                format="json",
            )
            assert response.status_code == status.HTTP_201_CREATED, kind


@pytest.mark.django_db
class TestWhatWasAlreadyThere:
    def test_an_existing_community_collection_stays_editable(
        self, authenticated_client, collection
    ):
        collection.mode = Collection.Mode.COMMUNITY
        collection.save(update_fields=["mode"])

        response = authenticated_client.patch(
            f"/api/v1/collections/{collection.code}/",
            {"headline": "Renamed", "mode": "COMMUNITY"},
            format="json",
        )

        assert response.status_code == status.HTTP_200_OK
        collection.refresh_from_db()
        assert collection.headline == "Renamed"


class TestThePolicyItself:
    def test_it_answers_every_caller_without_a_query(self, django_assert_num_queries, user):
        """`/{kind}/{code}` is public, and the answer is the same for everybody."""
        policy = HostedCreatorPolicy()

        with django_assert_num_queries(0):
            anonymous = policy.capabilities(AnonymousUser())
            signed_in = policy.capabilities(user)

        assert anonymous == signed_in
        assert set(anonymous.collection_modes) == set(Collection.Mode.values)
        assert set(anonymous.thing_types) == set(Thing.Type.values)
