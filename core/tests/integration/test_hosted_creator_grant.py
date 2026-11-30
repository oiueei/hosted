"""Who creates for free here: the mark, the command that gives it and the endpoint that says it.

**Tests code that is not in the standalone** (see `test_hosted_popin.py` for why the file
sits here). What it protects:

- the mark is **per person** (one row each) and says on which days it holds: no end date is
  for ever, and the end date itself is still free;
- the command gives the mark to the **owner** of each collection and to nobody who merely
  curates it, writes nothing without `--commit`, never prints an email address, and a code
  that is no collection does not stop the others;
- the endpoint tells a signed-in account its mark, and tells nothing of an expired one.
"""

import re
from datetime import date, timedelta
from io import StringIO
from pathlib import Path

import pytest
from django.core.management import call_command
from django.core.management.base import CommandError
from django.db import IntegrityError, transaction
from django.utils import timezone

from core.models import Collection, User
from hosted.metrics import SEED_USER_CODES
from hosted.models import CreatorGrant
from hosted.terms import FOUNDING_CUTOFF

URL = "/api/v1/hosted/me/creator-grant/"
TODAY = date(2026, 11, 30)


def run(*args):
    out = StringIO()
    call_command("grant_creator", *args, stdout=out)
    return out.getvalue()


def a_collection(code, owner, **extra):
    return Collection.objects.create(code=code, owner=owner, headline=f"Group {code}", **extra)


@pytest.mark.django_db
class TestTheMark:
    def test_with_no_end_date_it_holds_for_ever(self, user):
        grant = CreatorGrant.objects.create(user=user, reason="EARLY_ADOPTER")

        assert grant.is_active(TODAY)
        assert grant.is_active(date(2099, 1, 1))

    def test_the_end_date_itself_is_still_free_and_the_day_after_is_not(self, user):
        grant = CreatorGrant.objects.create(user=user, reason="BETA", free_until=TODAY)

        assert grant.is_active(TODAY)
        assert grant.is_active(TODAY - timedelta(days=1))
        assert not grant.is_active(TODAY + timedelta(days=1))

    def test_a_person_has_one_mark_and_not_two(self, user):
        CreatorGrant.objects.create(user=user, reason="BETA")

        with pytest.raises(IntegrityError), transaction.atomic():
            CreatorGrant.objects.create(user=user, reason="PATRON")

    def test_it_is_reachable_from_the_person(self, user):
        grant = CreatorGrant.objects.create(user=user, reason="COMP", note="a favour")

        assert user.creator_grant == grant

    def test_the_longest_reason_fits_its_column(self, user):
        longest = max(CreatorGrant.Reason.values, key=len)
        field = CreatorGrant._meta.get_field("reason")

        assert len(longest) <= field.max_length
        assert len(CreatorGrant.objects.create(user=user, reason=longest).reason) <= 14

    def test_a_code_is_six_characters(self, user):
        assert len(CreatorGrant.objects.create(user=user, reason="BETA").code) == 6


@pytest.mark.django_db
class TestTheCommand:
    def test_the_owner_of_a_collection_gets_the_mark(self, user):
        a_collection("COL001", user)

        run("--reason", "EARLY_ADOPTER", "--collection", "COL001", "--commit")

        grant = CreatorGrant.objects.get(user=user)
        assert (grant.reason, grant.free_until) == ("EARLY_ADOPTER", None)

    def test_somebody_who_only_curates_does_not(self, user, user2):
        collection = a_collection("COL001", user)
        collection.co_owners.add(user2)
        collection.invites.add(user2)

        run("--reason", "EARLY_ADOPTER", "--collection", "COL001", "--commit")

        assert CreatorGrant.objects.filter(user=user).exists()
        assert not CreatorGrant.objects.filter(user=user2).exists()

    def test_two_collections_of_the_same_owner_are_one_mark(self, user):
        a_collection("COL001", user)
        a_collection("COL002", user)

        out = run(
            "--reason", "BETA", "--collection", "COL001", "--collection", "COL002", "--commit"
        )

        assert CreatorGrant.objects.filter(user=user).count() == 1
        assert "COL001, COL002" in out

    def test_without_commit_nothing_is_written(self, user):
        a_collection("COL001", user)

        out = run("--reason", "EARLY_ADOPTER", "--collection", "COL001")

        assert not CreatorGrant.objects.exists()
        assert "Dry run" in out
        assert "--commit" in out

    def test_running_it_again_updates_the_mark_and_does_not_double_it(self, user):
        a_collection("COL001", user)
        run("--reason", "BETA", "--until", "2027-01-31", "--collection", "COL001", "--commit")

        out = run("--reason", "BETA", "--collection", "COL001", "--note", "x", "--commit")

        grant = CreatorGrant.objects.get(user=user)
        assert (grant.reason, grant.free_until, grant.note) == ("BETA", None, "x")
        assert CreatorGrant.objects.count() == 1
        assert "updated" in out

    def test_a_mark_of_another_reason_is_left_alone_and_said_so(self, user):
        a_collection("COL001", user)
        CreatorGrant.objects.create(user=user, reason="EARLY_ADOPTER")

        out = run(
            "--reason", "BETA", "--until", "2027-01-31", "--collection", "COL001", "--commit"
        )  # fmt: skip

        grant = CreatorGrant.objects.get(user=user)
        assert (grant.reason, grant.free_until) == ("EARLY_ADOPTER", None)
        assert f"{user.code}: has EARLY_ADOPTER, skipped; use --replace to change it" in out
        assert "1 skipped" in out

    def test_replace_changes_the_reason_of_a_mark_that_has_another(self, user):
        a_collection("COL001", user)
        CreatorGrant.objects.create(user=user, reason="EARLY_ADOPTER")

        run(
            "--reason", "BETA", "--until", "2027-01-31",
            "--collection", "COL001", "--replace", "--commit",
        )  # fmt: skip

        grant = CreatorGrant.objects.get(user=user)
        assert (grant.reason, grant.free_until) == ("BETA", date(2027, 1, 31))

    def test_the_same_reason_updates_the_date_and_the_note(self, user):
        a_collection("COL001", user)
        CreatorGrant.objects.create(user=user, reason="BETA", free_until=date(2027, 1, 31))

        out = run(
            "--reason", "BETA", "--until", "2027-03-31", "--note", "later",
            "--collection", "COL001", "--commit",
        )  # fmt: skip

        grant = CreatorGrant.objects.get(user=user)
        assert (grant.free_until, grant.note) == (date(2027, 3, 31), "later")
        assert "skipped" not in out.replace("0 skipped", "")

    def test_a_dry_run_changes_nothing_even_with_replace(self, user):
        a_collection("COL001", user)
        CreatorGrant.objects.create(user=user, reason="EARLY_ADOPTER")

        run("--reason", "BETA", "--collection", "COL001", "--replace")

        assert CreatorGrant.objects.get(user=user).reason == "EARLY_ADOPTER"

    def test_the_others_in_the_same_run_are_still_marked(self, user, user2):
        a_collection("COL001", user)
        a_collection("COL002", user2)
        CreatorGrant.objects.create(user=user, reason="EARLY_ADOPTER")

        run("--reason", "BETA", "--collection", "COL001", "--collection", "COL002", "--commit")

        assert CreatorGrant.objects.get(user=user).reason == "EARLY_ADOPTER"
        assert CreatorGrant.objects.get(user=user2).reason == "BETA"

    def test_an_end_date_is_kept(self, user):
        a_collection("COL001", user)

        run("--reason", "PATRON", "--until", "2027-06-30", "--collection", "COL001", "--commit")

        assert CreatorGrant.objects.get(user=user).free_until == date(2027, 6, 30)

    def test_a_code_that_is_no_collection_is_reported_and_the_rest_go_on(self, user):
        a_collection("COL001", user)

        out = run(
            "--reason", "BETA", "--collection", "NOPE00", "--collection", "COL001", "--commit"
        )

        assert "NOPE00" in out
        assert CreatorGrant.objects.filter(user=user).exists()

    def test_an_email_gives_the_mark_to_that_account(self, user):
        run("--reason", "COMP", "--email", user.email.upper(), "--commit")

        assert CreatorGrant.objects.filter(user=user, reason="COMP").exists()

    def test_an_address_with_no_account_is_reported_and_the_rest_go_on(self, user):
        out = run(
            "--reason",
            "COMP",
            "--email",
            "nobody@your-domain.test",
            "--email",
            user.email,
            "--commit",
        )

        assert CreatorGrant.objects.count() == 1
        assert "skipped" in out

    def test_the_output_never_holds_an_email_address(self, user, user2):
        a_collection("COL001", user)
        a_collection("COL002", user2)

        out = run(
            "--reason", "EARLY_ADOPTER",
            "--collection", "COL001",
            "--collection", "COL002",
            "--email", user.email,
            "--email", "nobody@your-domain.test",
            "--commit",
        )  # fmt: skip

        assert "@" not in out
        assert user.email not in out and user2.email not in out
        assert user.code in out and user2.code in out

    @pytest.mark.parametrize(
        "args",
        [
            ["--reason", "BETA"],
            ["--reason", "BETA", "--until", "30/06/2027", "--email", "a@your-domain.test"],
            ["--reason", "BETA", "--note", "x" * 257, "--email", "a@your-domain.test"],
        ],
    )
    def test_arguments_that_make_no_sense_are_refused(self, args):
        with pytest.raises(CommandError):
            run(*args)

    def test_a_reason_that_does_not_exist_is_refused(self):
        with pytest.raises(CommandError):
            run("--reason", "FRIEND", "--email", "a@your-domain.test")


def an_account(code, day, **extra):
    return User.objects.create(
        code=code, email=f"{code.lower()}@your-domain.test", created=day, **extra
    )


@pytest.mark.django_db
class TestFoundingAccounts:
    CUT = date(2026, 6, 15)

    def test_the_reason_fits_its_column(self):
        assert len("FOUNDING") <= CreatorGrant._meta.get_field("reason").max_length
        assert "FOUNDING" in CreatorGrant.Reason.values

    def test_the_day_itself_is_in_and_the_day_after_is_out(self):
        on = an_account("ACC001", self.CUT)
        before = an_account("ACC002", self.CUT - timedelta(days=1))
        after = an_account("ACC003", self.CUT + timedelta(days=1))

        run("--reason", "FOUNDING", "--joined-until", self.CUT.isoformat(), "--commit")

        marked = set(CreatorGrant.objects.values_list("user_id", flat=True))
        assert {on.pk, before.pk} <= marked
        assert after.pk not in marked
        assert CreatorGrant.objects.get(user=on).free_until is None

    def test_the_seed_characters_are_left_out(self):
        seed = an_account(sorted(SEED_USER_CODES)[0], self.CUT)
        real = an_account("ACC001", self.CUT)

        run("--reason", "FOUNDING", "--joined-until", self.CUT.isoformat(), "--commit")

        assert not CreatorGrant.objects.filter(user=seed).exists()
        assert CreatorGrant.objects.filter(user=real).exists()

    def test_an_early_adopter_is_not_touched_without_replace(self):
        early = an_account("ACC001", self.CUT)
        CreatorGrant.objects.create(user=early, reason="EARLY_ADOPTER")
        other = an_account("ACC002", self.CUT)

        out = run("--reason", "FOUNDING", "--joined-until", self.CUT.isoformat(), "--commit")

        assert CreatorGrant.objects.get(user=early).reason == "EARLY_ADOPTER"
        assert CreatorGrant.objects.get(user=other).reason == "FOUNDING"
        assert "has EARLY_ADOPTER, skipped" in out

    def test_a_dry_run_writes_nothing(self):
        an_account("ACC001", self.CUT)

        out = run("--reason", "FOUNDING", "--joined-until", self.CUT.isoformat())

        assert not CreatorGrant.objects.exists()
        assert "Dry run" in out

    def test_it_combines_with_a_collection(self, user):
        a_collection("COL001", user)
        an_account("ACC001", self.CUT)

        run(
            "--reason", "FOUNDING", "--joined-until", self.CUT.isoformat(),
            "--collection", "COL001", "--commit",
        )  # fmt: skip

        marked = set(CreatorGrant.objects.values_list("user_id", flat=True))
        assert marked == {user.pk, "ACC001"}

    def test_a_date_that_is_not_one_is_refused(self):
        with pytest.raises(CommandError):
            run("--reason", "FOUNDING", "--joined-until", "yesterday")

    def test_with_many_people_only_the_summary_and_the_first_ten_are_listed(self):
        for number in range(60):
            an_account(f"M{number:05d}", self.CUT)

        out = run("--reason", "FOUNDING", "--joined-until", self.CUT.isoformat(), "--commit")

        listed = [line for line in out.splitlines() if "collections:" in line]
        assert len(listed) == 10
        assert "60 people" in out
        assert "more not listed" in out

    def test_with_few_people_every_one_is_listed(self):
        for number in range(5):
            an_account(f"F{number:05d}", self.CUT)

        out = run("--reason", "FOUNDING", "--joined-until", self.CUT.isoformat())

        assert len([line for line in out.splitlines() if "collections:" in line]) == 5


class TestTheCutoffIsTheSameOnBothSides:
    def test_the_server_and_the_page_name_the_same_day(self):
        source = (
            Path(__file__).resolve().parents[3] / "frontend/src/deployment/foundingCutoff.js"
        ).read_text()
        written = re.search(r"FOUNDING_CUTOFF = '(\d{4}-\d{2}-\d{2})'", source)

        assert written, "FOUNDING_CUTOFF not found in foundingCutoff.js"
        assert written.group(1) == FOUNDING_CUTOFF.isoformat()


@pytest.mark.django_db
class TestTheEndpoint:
    def test_without_a_session_it_is_a_401(self, api_client):
        assert api_client.get(URL).status_code == 401

    def test_somebody_with_no_mark_gets_nulls(self, authenticated_client):
        response = authenticated_client.get(URL)

        assert response.status_code == 200
        assert response.json() == {"reason": None, "free_until": None}

    def test_a_mark_for_ever_says_its_reason_and_no_date(self, authenticated_client, user):
        CreatorGrant.objects.create(user=user, reason="EARLY_ADOPTER")

        assert authenticated_client.get(URL).json() == {
            "reason": "EARLY_ADOPTER",
            "free_until": None,
        }

    def test_a_founding_account_is_told_as_such(self, authenticated_client, user):
        CreatorGrant.objects.create(user=user, reason="FOUNDING")

        assert authenticated_client.get(URL).json() == {"reason": "FOUNDING", "free_until": None}

    def test_a_mark_with_a_date_says_it(self, authenticated_client, user):
        CreatorGrant.objects.create(user=user, reason="PATRON", free_until=date(2099, 6, 30))

        assert authenticated_client.get(URL).json() == {
            "reason": "PATRON",
            "free_until": "2099-06-30",
        }

    def test_an_expired_mark_is_the_same_as_none(self, authenticated_client, user):
        CreatorGrant.objects.create(
            user=user, reason="BETA", free_until=timezone.localdate() - timedelta(days=1)
        )

        assert authenticated_client.get(URL).json() == {"reason": None, "free_until": None}

    def test_the_last_free_day_still_counts(self, authenticated_client, user):
        CreatorGrant.objects.create(user=user, reason="BETA", free_until=timezone.localdate())

        assert authenticated_client.get(URL).json()["reason"] == "BETA"

    def test_it_tells_nothing_of_anybody_else(self, authenticated_client, user2):
        CreatorGrant.objects.create(user=user2, reason="EARLY_ADOPTER")

        assert authenticated_client.get(URL).json() == {"reason": None, "free_until": None}

    def test_it_is_only_for_reading(self, authenticated_client):
        assert authenticated_client.post(URL, {}, format="json").status_code == 405


@pytest.mark.django_db
def test_the_admin_finds_a_mark_by_the_email_of_the_person(user):
    from django.contrib import admin

    from hosted.admin import CreatorGrantAdmin

    assert "user__email" in CreatorGrantAdmin(CreatorGrant, admin.site).search_fields
    assert User.objects.filter(pk=user.pk).exists()
