import { render, screen, act, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router';
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest';
import i18n from 'i18next';

import './testI18n';
import NewCollectionPage from '../pages/NewCollectionPage';
import { settle } from '../test/settle';

/**
 * The beta notice on `/new`: one thing for everybody, another for the people this deployment
 * marked as early adopters. What it protects: the mark decides the wording (and only the
 * early-adopter mark does), a failed or pending read never blocks the page or shows the
 * wrong one, and each wording exists in the three languages exactly as written.
 */

window.scrollTo = vi.fn();

const GENERAL = {
  en: "OIUEEI is in beta: creating collections costs nothing. One day we'll start charging; we'll let you know well in advance and you'll get a year free.",
  es: 'OIUEEI está en beta: crear colecciones no cuesta nada. Algún día pasaremos a cobrar; te avisaremos con tiempo y tendrás un año gratis.',
  ca: "OIUEEI està en beta: crear col·leccions no costa res. Algun dia passarem a cobrar; t'avisarem amb temps i tindràs un any gratis.",
};
const EARLY = {
  en: 'Thank you for being here from the start: for you, OIUEEI is free forever.',
  es: 'Gracias por estar desde el principio: para ti, OIUEEI es gratis para siempre.',
  ca: 'Gràcies per ser-hi des del principi: per a tu, OIUEEI és gratis per sempre.',
};

const OPEN = {
  collection_modes: ['PROPRIETARY', 'COMMUNITY', 'NETWORK'],
  collection_kinds: ['STALL', 'LIBRARY', 'SHED'],
  thing_types: ['GIFT_THING', 'SELL_THING', 'LEND_THING', 'RENT_THING', 'RESERVE_THING'],
  request_url: null,
  co_owners_enabled: true,
};

const json = (body, ok = true) =>
  Promise.resolve({ ok, status: ok ? 200 : 500, json: () => Promise.resolve(body) });

/** `grant` is the answer of the grant endpoint: a body, an Error to fail with, or a promise. */
function serve(grant) {
  globalThis.fetch = vi.fn((url) => {
    if (String(url).includes('/hosted/me/creator-grant/')) {
      if (grant instanceof Error) return Promise.reject(grant);
      if (grant instanceof Promise) return grant;
      return json(grant);
    }
    return json({ capabilities: OPEN });
  });
}

async function renderNew() {
  const view = render(
    <MemoryRouter initialEntries={['/new']}>
      <Routes>
        <Route path="/new" element={<NewCollectionPage />} />
      </Routes>
    </MemoryRouter>
  );
  await settle(fetch);
  return view;
}

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('userCode', `U${Math.random()}`);
});

afterEach(async () => {
  await act(async () => {
    await i18n.changeLanguage('en');
  });
});

describe('the beta notice on /new', () => {
  test('somebody with no mark reads the general notice, labelled Beta', async () => {
    serve({ reason: null, free_until: null });
    await renderNew();

    expect(await screen.findByText(GENERAL.en)).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
    expect(screen.queryByText(EARLY.en)).not.toBeInTheDocument();
  });

  test('an early adopter reads their own, labelled Early adopter', async () => {
    serve({ reason: 'EARLY_ADOPTER', free_until: null });
    await renderNew();

    expect(await screen.findByText(EARLY.en)).toBeInTheDocument();
    expect(screen.getByText('Early adopter')).toBeInTheDocument();
    expect(screen.queryByText(GENERAL.en)).not.toBeInTheDocument();
  });

  test('a founding account reads the same thank-you, under the same label', async () => {
    serve({ reason: 'FOUNDING', free_until: null });
    await renderNew();

    expect(await screen.findByText(EARLY.en)).toBeInTheDocument();
    expect(screen.getByText('Early adopter')).toBeInTheDocument();
    expect(screen.queryByText(GENERAL.en)).not.toBeInTheDocument();
  });

  test.each(['BETA', 'PATRON', 'COMP'])(
    'a %s mark reads the general notice for now',
    async (reason) => {
      serve({ reason, free_until: '2099-01-31' });
      await renderNew();

      expect(await screen.findByText(GENERAL.en)).toBeInTheDocument();
      expect(screen.queryByText(EARLY.en)).not.toBeInTheDocument();
    }
  );

  test('when the read fails the general notice stands', async () => {
    serve({}, false);
    globalThis.fetch = vi.fn((url) =>
      String(url).includes('/hosted/me/creator-grant/')
        ? json({}, false)
        : json({ capabilities: OPEN })
    );
    await renderNew();

    expect(await screen.findByText(GENERAL.en)).toBeInTheDocument();
  });

  test('when the request itself breaks the general notice stands', async () => {
    serve(new Error('offline'));
    await renderNew();

    expect(await screen.findByText(GENERAL.en)).toBeInTheDocument();
  });

  test('while the mark loads nothing is painted, and the cards are there already', async () => {
    serve(new Promise(() => {}));
    render(
      <MemoryRouter initialEntries={['/new']}>
        <Routes>
          <Route path="/new" element={<NewCollectionPage />} />
        </Routes>
      </MemoryRouter>
    );
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(3));

    expect(screen.queryByText(GENERAL.en)).not.toBeInTheDocument();
    expect(screen.queryByText(EARLY.en)).not.toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  test.each(['en', 'es', 'ca'])(
    'in %s the two wordings are the ones written for it',
    async (language) => {
      await act(async () => {
        await i18n.changeLanguage(language);
      });
      serve({ reason: null, free_until: null });
      const { unmount } = await renderNew();
      expect(await screen.findByText(GENERAL[language])).toBeInTheDocument();
      unmount();

      serve({ reason: 'EARLY_ADOPTER', free_until: null });
      await renderNew();
      expect(await screen.findByText(EARLY[language])).toBeInTheDocument();
    }
  );

  test('it is an information notice with no way to close it', async () => {
    serve({ reason: null, free_until: null });
    await renderNew();
    await screen.findByText(GENERAL.en);

    // HDS draws the type of a notification as the icon in front of its label.
    const label = screen.getByText('Beta');
    expect(label.querySelector('svg')).toHaveAttribute('aria-label', 'info-circle-fill');
    expect(screen.queryByRole('button', { name: /close/i })).not.toBeInTheDocument();
  });

  test('it asks the server once, for the signed-in account', async () => {
    serve({ reason: null, free_until: null });
    await renderNew();
    await waitFor(() => expect(screen.getByText(GENERAL.en)).toBeInTheDocument());

    const calls = fetch.mock.calls.filter(([url]) => String(url).includes('creator-grant'));
    expect(calls).toHaveLength(1);
  });

  test('it sits above the kind cards', async () => {
    serve({ reason: null, free_until: null });
    await renderNew();
    const notice = await screen.findByText(GENERAL.en);
    const cards = document.querySelector('.kind-cards');

    expect(notice.compareDocumentPosition(cards) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
