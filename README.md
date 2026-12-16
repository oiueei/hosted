# OIUEEI — the oiueei.com deployment

This repository is the **running deployment** behind [oiueei.com](https://oiueei.com):
the application from [`oiueei/standalone`](https://github.com/oiueei/standalone) plus the thin
service layer one operator adds to run it as a service.

## You are probably looking for the standalone repo

Everything about OIUEEI itself — what it is, the data model, the API, the tech stack, how to
**self-host your own**, the environment variables, the security measures, the roadmap — lives
in **[`oiueei/standalone`](https://github.com/oiueei/standalone)** and its `README.md`,
`SELF_HOSTING.md`, `HEROKU.md`, `CONTRIBUTING.md`, `DESIGN.md` and the `CLAUDE.md` files. This
repo does not repeat any of it, and it is not the one to fork or file issues against.

The licence is the same — **EUPL-1.2**, see [`LICENSE`](LICENSE), unchanged from upstream.

## What this repo adds on top of upstream

Only what belongs to *this* operator's service — never a change to shared behaviour:

| Addition | What it is |
|---|---|
| [`hosted/`](hosted/) | The service-layer Django app: the open sign-up door (`/api/v1/auth/pop-in/`), where “Request access” lives (a Tally form per language, answered in the admin; the old `/request-access/` address redirects to it), the creator-validation model, the weekly operator report. See [`hosted/README.md`](hosted/README.md). |
| `frontend/src/deployment/` | The SPA half — the front page (`/`, `/es`, `/ca`, `/about`), the `/demos`, `/popin` and `/faq` pages and their copy, replacing the empty stubs upstream ships. |
| [`DESIGN_HOSTED.md`](DESIGN_HOSTED.md) | Design rules for those surfaces. Adds to `DESIGN.md`, never overrides it. |
| `frontend/src/legal/{ca,en,es}.js` | The full RGPD/LSSI legal notice. The operator's identity is injected from `VITE_LEGAL_OPERATOR` / `_NIF` / `_ADDRESS` at build time — `frontend/scripts/check-legal-env.mjs` enforces it, so the tax ID and address are never committed. |
| `config/settings/*.py`, `requirements/production.txt` | Sentry (EU region, PII scrubbed) and the settings that mount `hosted/`. |
| `.github/workflows/hosted.yml` | A coverage floor for `hosted/`, which the shared workflow cannot give it. |
| `package.json` | `heroku-postbuild` fetches the Curiosa font (its licence forbids redistributing it, so it is never committed — see `HEROKU.md`). |

## Keeping in sync with upstream

This repo shares history with `oiueei/standalone`, so upstream merges cleanly. Keeping the
two as separate clones or as two branches of a single working copy is a local choice; either
way the merge only ever runs in one direction — upstream's `main` into this repo's `main`,
never the reverse. When the product moves:

```bash
git merge origin/main    # or the local branch tracking upstream's main
git push                 # to this repo
```

Expect a conflict in `frontend/src/legal/{ca,en,es}.js` most times upstream touches the legal
text: keep this repo's version and reapply any structural change by hand. `config/settings/*.py`,
`frontend/package.json` and `requirements/production.txt` conflict only when upstream edits the
same lines. This file is marked `merge=ours` in `.gitattributes` so it is left alone
automatically — run `git config merge.ours.driver true` once per working copy for that to
take effect. It lives in `.git/config`, so a fresh clone needs it again.

## Deploying

See [`HEROKU.md`](HEROKU.md) for the full setup. On top of the upstream config vars this
deployment also needs `VITE_LEGAL_OPERATOR` / `_NIF` / `_ADDRESS`, `SENTRY_DSN` (an EU-region
DSN — `…ingest.de.sentry.io`), `STATS_EMAIL` and `CURIOSA_FONT_URL`.

## Where the data goes

Error monitoring is Sentry, added by this deployment: events are scrubbed of cookies, auth headers,
IP and user identity before they leave (`send_default_pii=False` and a `before_send` hook).

For the official deployment at **oiueei.com**, the verified locations are (checked 2026-08-23): application dyno in Heroku's **EU region**, PostgreSQL in **eu-west-1 (Ireland)**, email through **Mailgun's EU region** (`smtp.eu.mailgun.org`), images in **Hetzner Object Storage, Falkenstein (Germany)** — moving them off Cloudinary's US region is what that migration was for — and error monitoring in **Sentry's EU region** (Germany). Those are the five places the data is, and it is still deliberately not written as "everything is in Europe": the **servers** that hold the data are European, three of the **companies** are not — Salesforce, Functional Software and Cloudflare are US-incorporated, which is a different question from where the bytes sit, and the one the [`/legal`](https://oiueei.com/legal) page answers in full, transfer safeguards included. Cloudflare's network is global rather than European: it carries only the domain's DNS and the `www` redirect, and sees none of the app's traffic. Sentry is also the one flow you cannot check from your own browser, because it runs server-side: its region shows only in the host of the DSN (`…ingest.de.sentry.io` rather than `…ingest.us.sentry.io`), and the region is fixed when the *organisation* is created — which is why moving meant making a new one, not flipping a setting. The current state is always the one written on [`/legal`](https://oiueei.com/legal).

The domain's DNS is at **Cloudflare**: `www` is a 301 to `oiueei.com` there, and the app is set to "DNS only" (proxied, Cloudflare would see all the traffic, and that changes [`/legal`](https://oiueei.com/legal)).
