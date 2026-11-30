"""Mark people as creators who do not pay, from the collections they own or their emails.

    python manage.py grant_creator --reason EARLY_ADOPTER --collection ABC123 --collection DEF456
    python manage.py grant_creator --reason EARLY_ADOPTER --collection ABC123 --commit
    python manage.py grant_creator --reason PATRON --until 2027-06-30 --email <address> --commit
    python manage.py grant_creator --reason FOUNDING --joined-until <YYYY-MM-DD> --commit

**Dry-run is the default**, like ``purge_expired_data``: it says what it would write and
writes nothing until ``--commit``.

A collection stands for its **owner** (``Collection.owner``), never for the people who
curate it with them: the mark is a person's, and only the person who owns a collection is
the one who creates there. Two collections of the same owner are one mark. The command is
idempotent: a person who already has a mark has it updated, not doubled.

**A mark of another reason is never changed unless it is asked for.** Somebody who already
has a mark for a different reason is skipped, and the output says so; ``--replace`` is what
changes it. Run in bulk with a reason that carries an end date, the command would otherwise
turn a person who is free for ever into one who is free until a date. With the same reason,
the end date and the note are updated.

``--joined-until`` marks every account created on or before that day (the day itself
included), **leaving out the seed characters**, and combines with the rule above: somebody
already marked for another reason is skipped. With more than fifty people the output is the
summary and the first ten lines, since a whole deployment may be marked at once.

**The output holds no email address.** It names each person by their user code and lists
the collections they own among those given; an address that has no account, and a code that
is no collection, are reported and do not stop the rest.
"""

from datetime import date

from django.core.management.base import BaseCommand, CommandError

from core.models import Collection, User
from hosted.metrics import SEED_USER_CODES
from hosted.models import CreatorGrant

# Past this many people the lines per person are cut to the first few.
LISTED_UP_TO = 50
LISTED_WHEN_CUT = 10


def _parse_day(value, option):
    try:
        return date.fromisoformat(value)
    except ValueError as exc:
        raise CommandError(f"{option} must be a date like 2027-06-30.") from exc


class Command(BaseCommand):
    help = "Give people the creator mark (free to create), from collection codes or emails."

    def add_arguments(self, parser):
        parser.add_argument("--reason", required=True, choices=CreatorGrant.Reason.values)
        parser.add_argument(
            "--until",
            help="Last free day, YYYY-MM-DD. Left out, the mark is for ever.",
        )
        parser.add_argument("--note", default="", help="A note for the operator's own memory.")
        parser.add_argument(
            "--collection",
            action="append",
            default=[],
            help="A collection code: its owner gets the mark. Repeatable.",
        )
        parser.add_argument(
            "--email",
            action="append",
            default=[],
            help="The email of an account. Repeatable.",
        )
        parser.add_argument(
            "--joined-until",
            help="Every account created on or before this day, YYYY-MM-DD (the seed ones aside).",
        )
        parser.add_argument(
            "--replace",
            action="store_true",
            help="Change the reason of a mark that already has another one.",
        )
        parser.add_argument(
            "--commit",
            action="store_true",
            help="Write the marks. Without it nothing is written.",
        )

    def handle(self, *args, **options):
        if not options["collection"] and not options["email"] and not options["joined_until"]:
            raise CommandError("Give at least one --collection, --email or --joined-until.")
        until = _parse_day(options["until"], "--until") if options["until"] else None
        joined_until = (
            _parse_day(options["joined_until"], "--joined-until")
            if options["joined_until"]
            else None
        )
        if len(options["note"]) > CreatorGrant._meta.get_field("note").max_length:
            raise CommandError("--note is too long.")

        commit = options["commit"]
        people = {}  # user code -> {"user": User, "collections": [codes]}

        codes = [code.strip().upper() for code in options["collection"]]
        found = {
            c.code: c for c in Collection.objects.filter(code__in=codes).select_related("owner")
        }
        for code in codes:
            collection = found.get(code)
            if collection is None:
                self.stdout.write(self.style.WARNING(f"No collection with code {code}: skipped."))
                continue
            entry = people.setdefault(
                collection.owner_id, {"user": collection.owner, "collections": []}
            )
            entry["collections"].append(code)

        for position, email in enumerate(options["email"], start=1):
            user = User.objects.filter(email__iexact=email.strip()).first()
            if user is None:
                self.stdout.write(
                    self.style.WARNING(
                        f"No account for the address given as --email #{position}: skipped."
                    )
                )
                continue
            people.setdefault(user.code, {"user": user, "collections": []})

        if joined_until:
            joined = User.objects.filter(created__lte=joined_until).exclude(
                code__in=SEED_USER_CODES
            )
            for user in joined:
                people.setdefault(user.code, {"user": user, "collections": []})

        marks = {g.user_id: g for g in CreatorGrant.objects.filter(user__in=people)}
        created = updated = skipped = 0
        lines = []
        for code, entry in sorted(people.items()):
            existing = marks.get(entry["user"].pk)
            if existing and existing.reason != options["reason"] and not options["replace"]:
                skipped += 1
                lines.append(
                    self.style.WARNING(
                        f"{code}: has {existing.reason}, skipped; use --replace to change it"
                    )
                )
                continue
            verb = "update" if existing else "create"
            if commit:
                CreatorGrant.objects.update_or_create(
                    user=entry["user"],
                    defaults={
                        "reason": options["reason"],
                        "free_until": until,
                        "note": options["note"],
                    },
                )
                verb = "updated" if existing else "created"
            if existing:
                updated += 1
            else:
                created += 1
            owned = ", ".join(entry["collections"]) or "-"
            lines.append(f"{code}: {verb} ({options['reason']}); collections: {owned}")

        if len(people) > LISTED_UP_TO:
            hidden = len(lines) - LISTED_WHEN_CUT
            lines = lines[:LISTED_WHEN_CUT] + [f"... and {hidden} more not listed."]
        for line in lines:
            self.stdout.write(line)

        mode = "Written" if commit else "Dry run, nothing written"
        self.stdout.write(
            f"{mode}: {len(people)} people ({created} new, {updated} already marked, "
            f"{skipped} skipped)."
        )
        if not commit and created + updated:
            self.stdout.write("Run again with --commit to write them.")
