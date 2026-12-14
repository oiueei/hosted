# OIUEEI — Design Guidelines for the Hosted Service

These are the design rules for the surfaces that exist **only on www.oiueei.com**: the
open sign-up door, the operator's "what is this" page, and what it says about the door being open.

## How this document relates to `DESIGN.md`

`DESIGN.md` is the canon and this file never repeats it. All twelve principles — HDS
first, tone, minimalism, mobile first, WCAG AA, no dark patterns, performance, i18n,
user data is never a product, Koros + theeeme, black icons, the four breakpoints —
apply here **unchanged**. Nothing about a page changes because there is an operator
behind it; what changes is that there are more pages.

Two rules keep it that way:

1. **This file adds, it never overrides.** This deployment only ever *adds* files the
   public repo does not have — that is what makes an upgrade a merge instead of an
   argument, and it is why there is no second `DESIGN.md`. Editing the canonical one
   here would put a prose conflict in the path of every design change upstream.
2. **A contradiction is a bug upstream, not a local exception.** If a hosted surface
   ever seems to need a principle broken, the principle was written as universal when
   it isn't. Fix it in `DESIGN.md` — name the part that depends on the deployment —
   and leave this file adding only what genuinely has nowhere else to live.

## 1. `/popin` — the demo door

**It is an acquisition funnel, not a showcase.** This is the piece most easily
described wrong, and the description drives the design: `/popin` creates a **real,
permanent account**, drops that person into the shared demo collections, and mails them
a magic link. Everything they create afterwards is real product, untouched by a
`seed_demo --reset`.

- **Never design it as "try it without signing up."** It *is* signing up. Copy that
  implies a throwaway session is the dark pattern DESIGN §6 exists to forbid, and it
  would be lying about an account that outlives the visit.
- **The demo data must say it is demo data.** A visible banner or alert — "⚠️ This is a
  demo" — wherever seed content is on screen. A product whose brand is honesty cannot
  let anyone mistake the showcase for the shop.
- **And it must be equally clear what is not demo.** The same person's own collections
  are real and survive the reset. One line where it matters beats a warning nobody can
  act on.
- **The demo collections are shared with everyone who pops in, and are reset by hand.**
  No copy anywhere may suggest privacy, permanence or ownership for anything left
  there.
- **It depends on the seed.** Without `seed_demo`, `/popin` and the sample collections
  land on empty pages or a 404 — so any design that assumes content must degrade to an
  honest empty state, not a broken one.

## 2. The front page and `/demos` — the operator's "what is this"

**It is one operator's speech, not the product's definition.** That is precisely why it
is not in the public repo: what OIUEEI *is* gets told in the `README`; what *this
service* is gets told here.

- Claims about the software must be checkable against the public repo. Claims about the
  service — who runs it, where the data lives, what is promised — belong to the
  operator and must not contradict `/legal`, which is the page the privacy claims tell
  people to go and check.
- The front page leads to `/demos` ("See the examples"), the example groups. All ten can
  be looked at without an account, so each card is linked to its group. It says that the
  examples are made up.

**The front page** (`/about`, and `/` for a visitor) is what the footer's about link and
Home's empty state point at (`aboutPath`, supplied through `frontend/src/deployment/`).
Shared components must never assume the page exists; upstream they render one link
fewer, and that is correct, not degraded. Its claims follow the same two rules as above.
It is a marketing page, not a screen of the app: its styles all hang from `.landing`, and
the app gains none from it.

## `/faq` — one row per question

It and `/popin` have one address per language (`/es/faq`, `/ca/faq`) besides the plain one, which
follows the reader's. Their words are JSON in `deployment/content/`, so the server writes the same
text into the HTML for whoever runs no JavaScript.

Each question is a native `<details>` with its question as an `<h2>` in the `<summary>`, not
HDS's `Accordion`: a recorded exception to DESIGN §1. The HDS one hides what is closed with
`display: none`, where the browser's own search cannot find it; a closed `<details>` keeps its
text in the page. The first is open, unless the address names another (`/faq#precio`), which
is then opened and scrolled to. Question and answer take the whole width of the content column
at every size.

---

## 3. The door is open

Any account creates any kind of collection, in any mode, with any verb, with nobody
reading a request first. The design job is to keep it that way **without** the quiet
leftovers of a gate.

- **No surface asks for permission.** No "needs approval" line, no "Request access" button
  and no page that explains how to ask. The shared `ApprovalNotice` stays in the public
  repo because the mechanism is generic; here nothing is withheld, so it never draws.
- **Nothing says one kind is for some people.** The three cards of `/new` are the same
  size and carry the same button.
- **No pricing language.** What the open door means for the future is said once, in the
  beta notice on `/new`, and nowhere else.
- **The beta notice is an information notice, and only that.** One HDS `Notification` of
  type info under the page title and above the cards, with a short label ("Beta", or "Early
  adopter" for somebody invited in person) and one or two sentences. It has no close button:
  it is a fact about the service, not an interruption to dismiss. It does not compete with
  the title (no heading above level 2, no colour of its own) and it never blocks the page:
  nothing is drawn while the account's mark loads, and if the read fails the general notice
  stands.
- **Guests are never touched by this.** Anyone invited to a collection browses, asks,
  reserves and contributes.
- The old addresses of "Request access" are out in emails already sent and in bookmarks;
  they go to `/new`, for good.

## 4. What is deliberately not in this document

Nothing about **prices, plans, limits or trial periods**. There is no paid tier today, so
there is no pricing surface to design. The published terms do say a paid plan for new
accounts is planned for later (accounts from the testing stage stay free) — but that
decision is not taken, nothing about it is drawn in advance, and until it is this document
has nothing to add. When it changes, the work adds sections here; it does not change
`DESIGN.md`.

## Checklist — hosted surfaces only

Run this **after** the twelve checks in `DESIGN.md`, not instead of them:

1. Does anything showing seed data say, visibly, that it is a demo?
2. Does any copy imply `/popin` is a throwaway session rather than a real account?
3. Does any demo surface imply privacy or permanence for what is left there?
4. Does the front page or `/demos` claim anything about the software the public repo cannot back, or
   anything about the service that `/legal` does not?
5. Does any shared component assume a deployment page (`aboutPath`, the open door)
   exists?
6. Does the approval notice read as "not yet" rather than as a plan you could buy?
7. Is the request form still asking for a written answer?
8. Does any gate copy leak onto a guest-facing surface?
