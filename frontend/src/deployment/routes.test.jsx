import { render, screen, waitFor, within } from '@testing-library/react';
import i18n from 'i18next';
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest';

import './testI18n';
import App from '../App';
import ca from '../i18n/locales/ca.json';
import es from '../i18n/locales/es.json';
import { switchLanguage } from '../test/settle';
import { deploymentRoutes, popInPath, aboutPath, faqPath } from './index';

/**
 * The pages this deployment adds, mounted and reachable.
 *
 * `src/test/deployment.test.jsx` (upstream) pins the *mechanism* with the module
 * mocked: a route above the catch-all, a button that follows popInPath. This
 * pins the *contents* — that this deployment really does declare /popin,
 * /demos and /faq, and that App.jsx renders them from the real module.
 *
 * It matters because the failure is silent in both directions. Replace this
 * directory badly and the deployment simply stops answering two URLs that are
 * in emails, in printed QR codes and in the site footer; nothing errors, the
 * 404 page just starts appearing where a page used to be.
 */

window.scrollTo = vi.fn();
globalThis.fetch = vi.fn(() =>
  Promise.resolve({ ok: false, status: 400, json: () => Promise.resolve({}) })
);

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

describe('this deployment declares its own pages', () => {
  test('every route, and the paths the shared components read', () => {
    expect(deploymentRoutes.map((route) => route.path)).toEqual([
      '/popin',
      '/es/popin',
      '/ca/popin',
      '/demos',
      '/es/demos',
      '/ca/demos',
      '/welcome',
      '/faq',
      '/es/faq',
      '/ca/faq',
      '/es',
      '/ca',
      '/about',
      '/contributing',
      '/es/colabora',
      '/ca/col-labora',
      '/give-away-or-sell',
      '/es/regalar-o-vender',
      '/ca/regalar-o-vendre',
      '/library-of-things',
      '/es/biblioteca-de-cosas',
      '/ca/biblioteca-de-coses',
      '/book-order-share-swap',
      '/es/reservar-encargar-compartir',
      '/ca/reservar-encarregar-compartir',
      '/for-organisations',
      '/es/para-entidades',
      '/ca/per-a-entitats',
    ]);
    // The three values that make LoginPage, SiteFooter, CollectionPage and
    // VerifyPage behave as a hosted service rather than as an invite-only
    // checkout, without any of them being edited. Each must name a route
    // declared above: upstream's rule is that a null means no link at all,
    // precisely so that no link ever points at a page that is not there.
    // The "new here?" button on /login goes to the front page, not straight to the
    // open door: the page offers the door itself.
    expect(popInPath).toBe('/about');
    expect(aboutPath).toEqual({ en: '/about', es: '/es', ca: '/ca' });
    expect(faqPath).toEqual({ en: '/faq', es: '/es/faq', ca: '/ca/faq' });

    const declared = deploymentRoutes.map((route) => route.path);
    // `/` is not in the list: it is the Home of whoever has a session.
    for (const path of [popInPath, ...Object.values(aboutPath), ...Object.values(faqPath)]) {
      expect(declared).toContain(path);
    }
  });
});

describe('the app serves them', () => {
  test('/popin renders the open door rather than the 404 page', async () => {
    window.history.pushState({}, '', '/popin');
    render(<App />);

    expect(await screen.findByRole('heading', { name: /come meet us/i })).toBeInTheDocument();
  });

  test('/popin has no link to /login: the page is the form', async () => {
    // The whole page, not the mocked component: what the visitor sees is
    // MagicLinkJoinPage honouring the prop PopInPage passes it.
    window.history.pushState({}, '', '/popin');
    render(<App />);
    await screen.findByRole('heading', { name: /come meet us/i });

    expect(document.querySelector('a[href="/login"]')).toBeNull();
    expect(screen.queryByText(/already have an account/i)).toBeNull();
  });

  test('/welcome, which printed and saved links still name, goes to /demos', async () => {
    window.history.pushState({}, '', '/welcome');
    render(<App />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Examples to look at and try' })
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/demos');
  });

  test('/login\'s "new here?" button leads to /about, not straight to /popin', async () => {
    // Someone new reads what this is before being asked for an
    // email. The path is the deployment's `popInPath`, which LoginPage reads
    // without being edited — so this is what pins it end to end, in the page.
    window.history.pushState({}, '', '/login');
    render(<App />);

    const button = await screen.findByRole('link', { name: /new here/i });
    expect(button).toHaveAttribute('href', '/about');
    expect(document.querySelector('a[href="/popin"]')).toBeNull();
  });

  test('/login carries the claim only this deployment may make', async () => {
    window.history.pushState({}, '', '/login');
    render(<App />);

    // `login.operator` is empty upstream on purpose — a self-hoster cannot
    // inherit a statement about somebody else's servers — and LoginPage renders
    // the paragraph only when it is non-empty. So losing this string in a merge
    // does not break anything: the sentence simply stops being on the page.
    expect(await screen.findByText(/European servers/i)).toBeInTheDocument();
  });

  test('the footer reaches the about page from anywhere', async () => {
    window.history.pushState({}, '', '/login');
    render(<App />);

    // Upstream this link is absent (there is no such page); here it is the
    // stranger's way in from every page in the app.
    await waitFor(() => expect(document.querySelector('a[href="/about"]')).not.toBeNull());
  });
});

describe('the footer links each page in the language of the interface', () => {
  const footer = () => within(document.querySelector('.site-footer'));

  // The front page's title rotates on an interval (see landing.test.jsx).
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  });

  afterEach(async () => {
    vi.useRealTimers();
    await switchLanguage(i18n, 'en');
  });

  test('on /es it leads to /es/faq and marks "Qué es OIUEEI"', async () => {
    window.history.pushState({}, '', '/es');
    render(<App />);

    const about = await footer().findByRole('link', { name: es.footer.about });
    await waitFor(() => expect(about).toHaveAttribute('aria-current', 'page'));
    expect(about).toHaveAttribute('href', '/es');
    expect(footer().getByRole('link', { name: es.footer.faq })).toHaveAttribute('href', '/es/faq');
  });

  test('on /ca/faq "Preguntes freqüents" is the page on screen', async () => {
    window.history.pushState({}, '', '/ca/faq');
    render(<App />);

    const faq = await footer().findByRole('link', { name: ca.footer.faq });
    await waitFor(() => expect(faq).toHaveAttribute('aria-current', 'page'));
    expect(faq).toHaveAttribute('href', '/ca/faq');
    expect(footer().getByRole('link', { name: ca.footer.about })).not.toHaveAttribute(
      'aria-current'
    );
  });
});
