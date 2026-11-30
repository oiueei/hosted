"""What this deployment lets an account create: everything, during the beta.

The door is open. Any account opens any kind of collection (a stall, a library of
things, a shed) in any mode (proprietary, community, network) and offers a thing
under any verb, with no request to make and nothing to pay. There is no
``request_url`` either: nothing is withheld, so there is nowhere to ask.

If the door is ever closed again, what decides is ``CreatorGrant`` (who creates
for free, and until when) together with the subscription, not the old vetting
table: ``CreatorValidation`` stays in the database with its history and its admin,
unread.
"""

from core.models import Collection, Thing
from core.services.creator_policy import Capabilities, CreatorPolicy


class HostedCreatorPolicy(CreatorPolicy):
    """Every mode and every verb, for every account."""

    def capabilities(self, user) -> Capabilities:
        return Capabilities(
            collection_modes=tuple(Collection.Mode.values),
            thing_types=tuple(Thing.Type.values),
            request_url=None,
        )
