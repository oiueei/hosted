"""The day the conditions changed: accounts created up to it stay free.

The conditions used to promise that the accounts created during the testing stage would
stay free. They now say that creating collections is free while the service is in testing
and that a year free follows when charging starts, and that the accounts created **up to
and including** this day stay free for ever as the old wording said.

**It never moves once deployed**: it is who was promised free for ever, and updating the
conditions changes their own last-updated line, never this day. It is written once on
each side (the SPA has its own copy in `frontend/src/deployment/foundingCutoff.js`) and a
test reads both so they cannot come apart.
"""

from datetime import date

FOUNDING_CUTOFF = date(2026, 12, 1)
