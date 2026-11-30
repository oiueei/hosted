"""The two counters of the retired request-access page — dormant, numbers only.

**Tests code that is not in the standalone.** The page that explained what opens on request
is gone and nothing writes to `AccessInterest` any more; the table stays, with its history
and its read-only admin, like `CreatorValidation`. What it protects while it stays: a row is
a day, a need, a metric and a number, with no column that could hold a person, and nobody
can edit what was counted.
"""

from datetime import date

import pytest
from django.contrib import admin
from django.db import IntegrityError, transaction
from django.test import RequestFactory

from core.models import User
from hosted.admin import AccessInterestAdmin
from hosted.models import AccessInterest


@pytest.mark.django_db
class TestNobodyIsInTheCount:
    def test_a_row_has_no_column_that_could_hold_a_person_an_address_or_a_browser(self):
        names = {field.name for field in AccessInterest._meta.get_fields()}
        assert names == {"code", "date", "need", "metric", "count"}


@pytest.mark.django_db
class TestTheTable:
    def test_one_row_per_day_need_and_metric(self):
        AccessInterest.objects.create(date=date(2026, 10, 21), need="library", metric="SEEN")
        with pytest.raises(IntegrityError), transaction.atomic():
            AccessInterest.objects.create(date=date(2026, 10, 21), need="library", metric="SEEN")

    def test_the_admin_only_looks(self):
        model_admin = AccessInterestAdmin(AccessInterest, admin.site)
        request = RequestFactory().get("/")
        request.user = User.objects.create(
            code="SUPER2", email="super2@your-domain.test", is_staff=True, is_superuser=True
        )
        row = AccessInterest.objects.create(date=date(2026, 10, 21), need="library", metric="SEEN")

        assert model_admin.has_view_permission(request) is True
        assert model_admin.has_add_permission(request) is False
        assert model_admin.has_change_permission(request, row) is False
        assert model_admin.has_delete_permission(request, row) is False
