import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router';
import { vi, describe, test, expect, beforeEach } from 'vitest';

import './testI18n';
import NewCollectionPage from '../pages/NewCollectionPage';
import { requestAccessPaths, externalForms } from './index';
import { settle } from '../test/settle';

/**
 * `/new` on this deployment: the door is open, so the three kinds each have their button
 * and nobody is sent to ask for anything.
 *
 * What it protects: every card leads to the form of its kind, no card says "Request access"
 * (the page it led to is gone), and the real `deployment/` module has no request path and no
 * request form left to offer.
 */

window.scrollTo = vi.fn();

// What this deployment's creator policy answers every account on `GET /auth/me/`.
const OPEN = {
  collection_modes: ['PROPRIETARY', 'COMMUNITY', 'NETWORK'],
  collection_kinds: ['STALL', 'LIBRARY', 'SHED'],
  thing_types: ['GIFT_THING', 'SELL_THING', 'LEND_THING', 'RENT_THING', 'RESERVE_THING'],
  request_url: null,
  co_owners_enabled: true,
};

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('userCode', `U${Math.random()}`);
  globalThis.fetch = vi.fn(() =>
    Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ capabilities: OPEN }),
    })
  );
});

const renderNew = async () => {
  render(
    <MemoryRouter initialEntries={['/new']}>
      <Routes>
        <Route path="/new" element={<NewCollectionPage />} />
      </Routes>
    </MemoryRouter>
  );
  await settle(fetch);
  return screen.getAllByRole('listitem');
};

describe('the kind chooser on this deployment', () => {
  test('the stall, the library and the shed each have a button to the form of their kind', async () => {
    const [stall, library, shed] = await renderNew();

    expect(within(stall).getByRole('link')).toHaveAttribute('href', '/stall/new');
    expect(within(library).getByRole('link')).toHaveAttribute('href', '/library/new');
    expect(within(shed).getByRole('link')).toHaveAttribute('href', '/shed/new');
  });

  test('no card asks anybody to request access', async () => {
    await renderNew();

    expect(screen.queryByRole('link', { name: /request access/i })).not.toBeInTheDocument();
    expect(document.querySelector('a[href^="/access"]')).toBeNull();
  });

  test('the deployment has no page to ask on and no form to ask with', () => {
    expect(requestAccessPaths).toEqual({});
    expect(externalForms.requestAccess).toBeUndefined();
  });
});
