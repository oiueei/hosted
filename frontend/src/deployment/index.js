import { lazy } from 'react';

// The addresses of the help page, one per language: the same list the server reads.
import { faq } from './content/doors.json';

export { deploymentI18n } from './i18n';

/**
 * What this deployment adds to the SPA.
 *
 * Upstream this directory exports nothing but empties — no routes, no open
 * door, no about page, no forms of its own — and `App.jsx`, `LoginPage.jsx`,
 * `SiteFooter.jsx`, `CollectionPage.jsx`, `VerifyPage.jsx` and the components
 * that read `externalForms` read these values and are **byte-identical on both
 * branches**. That is the entire point: this file is
 * replaced wholesale, and nothing shared is edited, so a merge from upstream
 * stays a merge.
 *
 * See SELF_HOSTING.md §4.
 */

// Lazy, like every route in App.jsx, so each page ships as its own chunk.
const PopInPage = lazy(() => import('./pages/PopInPage'));
const DemosPage = lazy(() => import('./pages/DemosPage'));
const WelcomeRedirect = lazy(() => import('./pages/WelcomeRedirect'));
const FaqPage = lazy(() => import('./pages/FaqPage'));
// The two front-page templates have a named loader, and the `lazy` uses that same
// function: asking for the chunk early (see `preloadFor`) and React asking for it
// later are one request for one chunk.
export const loadLanding = () => import('./pages/LandingPage');
export const loadKindLanding = () => import('./pages/KindLandingPage');
const LandingPage = lazy(loadLanding);
const KindLandingPage = lazy(loadKindLanding);
const ContributingPage = lazy(() => import('./pages/ContributingPage'));

export const deploymentRoutes = [
  // The open door: enter an email, get a magic link, land in the demo
  // collections. Its API half is the `hosted` Django app. It and the help page have an
  // address per language, like the front page; the plain one follows the reader's.
  { path: '/popin', Component: PopInPage },
  { path: '/es/popin', Component: PopInPage },
  { path: '/ca/popin', Component: PopInPage },
  // The example groups, to look around before creating one; in one language each at
  // `/es/demos` and `/ca/demos`, like the front page.
  { path: '/demos', Component: DemosPage },
  { path: '/es/demos', Component: DemosPage },
  { path: '/ca/demos', Component: DemosPage },
  // The page that used to show the examples; its address is still out there.
  { path: '/welcome', Component: WelcomeRedirect },
  // The help page: price, who runs this, what state it is in. Same reason as
  // the front page — the answers are one operator's, not the product's.
  { path: '/faq', Component: FaqPage },
  { path: '/es/faq', Component: FaqPage },
  { path: '/ca/faq', Component: FaqPage },
  // The front page in one language each, for whoever arrives from a search: the address
  // fixes the language. In English it is `/` itself (see `visitorHome`).
  { path: '/es', Component: LandingPage },
  { path: '/ca', Component: LandingPage },
  // The same page for someone with a session too, to whom `/` is their own home.
  { path: '/about', Component: LandingPage },
  // "Contribute to OIUEEI", in one address per language; the front page's commitment links it.
  { path: '/contributing', Component: ContributingPage },
  { path: '/es/colabora', Component: ContributingPage },
  { path: '/ca/col-labora', Component: ContributingPage },
  // The page of each kind of group, in one address per language: what a search for it
  // lands on. Their words are in `content/landings.json`, which the server reads too.
  { path: '/give-away-or-sell', Component: KindLandingPage },
  { path: '/es/regalar-o-vender', Component: KindLandingPage },
  { path: '/ca/regalar-o-vendre', Component: KindLandingPage },
  { path: '/library-of-things', Component: KindLandingPage },
  { path: '/es/biblioteca-de-cosas', Component: KindLandingPage },
  { path: '/ca/biblioteca-de-coses', Component: KindLandingPage },
  { path: '/book-order-share-swap', Component: KindLandingPage },
  { path: '/es/reservar-encargar-compartir', Component: KindLandingPage },
  { path: '/ca/reservar-encarregar-compartir', Component: KindLandingPage },
  // The page for organisations, on the same template.
  { path: '/for-organisations', Component: KindLandingPage },
  { path: '/es/para-entidades', Component: KindLandingPage },
  { path: '/ca/per-a-entitats', Component: KindLandingPage },
];

const loaderOf = new Map([
  [LandingPage, loadLanding],
  [KindLandingPage, loadKindLanding],
]);

/**
 * The loader of the page the visitor is about to be shown, or `null` when it is not
 * one of the front pages.
 *
 * The addresses are read from `deploymentRoutes` (the rows whose page is one of the
 * two templates), never copied here. `/` is the front page only without a session: with
 * one it is the app's Home and nothing is asked for. A trailing `/` is accepted, as the
 * server does.
 */
export function preloadFor(pathname, hasSession) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (path === '/') return hasSession ? null : loadLanding;
  const route = deploymentRoutes.find((r) => r.path === path);
  return (route && loaderOf.get(route.Component)) || null;
}

function hasSession() {
  try {
    return !!window.localStorage.getItem('userCode');
  } catch {
    // Storage can throw in a locked-down context; without a way to know, the page
    // is asked for: a wrong guess costs one chunk, a missed one costs the head start.
    return false;
  }
}

// Start the front page's chunk with the main script, not once React reaches the route.
// A failure is swallowed: the `lazy` asks again and its error is the one that counts.
const early = preloadFor(window.location.pathname, hasSession());
if (early) early().catch(() => {});

// The front page: what somebody with no session finds at `/` (with one, it is the app's
// Home, as upstream).
export const visitorHome = LandingPage;

// Where the "new here?" button on /login goes, and the footer's "what OIUEEI is" link and
// the second button of Home's empty state ("See how it works"): the front page under an
// address that shows it with a session too. The open door ('/popin') and the example
// groups ('/demos') are reached from it.
export const popInPath = '/about';
// The footer and Home link the one of the reader's language; `/es` and `/ca` show the
// front page with a session too, like `/about`.
export const aboutPath = { en: '/about', es: '/es', ca: '/ca' };

// The help/FAQ link at the foot of /login, the last thing in the page's content
// (the "trouble signing in?" line that used to sit above it is gone: "Contact us"
// is in the site footer now). Upstream has this slot for exactly the content this
// deployment has: what it costs, who runs it, what state it is in.
//
// Pointed at the page above now that it answers in all three languages. It was
// deliberately `null` while only Spanish existed: /login is where a stranger
// arrives, and handing them a page in a language they did not choose is a worse
// welcome than one link fewer.
export const faqPath = faq.paths;

// The guide for whoever runs a group (the collection menu and the co-curator notice
// link to it): the FAQ's question on running a group, by its anchor.
export const curatorGuidePath = '/faq#dinamizar';

// The two ways of writing to the team go to forms on Tally, not to pages of the app: the
// footer's "Contact us" and "Ideas and bugs". Core knows nothing about who hosts them —
// `utils/externalForms.js` gives each place the address of the reader's language, exactly as
// it is written here (no parameter is added: nothing of the reader goes to Tally except what
// they type there), and the place opens it in a new tab. A language without an address uses
// `es`. Tally is named in the privacy section of /legal (src/legal/{es,ca,en}.js), which has
// to say as much as these forms receive.

// Where a request for access goes inside the app, by the value a policy withholds. This
// deployment withholds nothing (every account creates every kind of collection), so there is
// nowhere to ask and no "Request access" button.
export const requestAccessPaths = {};

export const externalForms = {
  contact: {
    es: 'https://tally.so/r/PdaOy1',
    ca: 'https://tally.so/r/Gx2lye',
    en: 'https://tally.so/r/Y5LagN',
  },
  feedback: {
    es: 'https://tally.so/r/lbZRb5',
    ca: 'https://tally.so/r/68XN1O',
    en: 'https://tally.so/r/A76Xkz',
  },
};

// The beta notice on /new (see NewCollectionNotice.jsx).
export { default as NewCollectionNotice } from './NewCollectionNotice';
