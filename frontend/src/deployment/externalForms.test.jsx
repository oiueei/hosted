import { render, screen, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest';
import i18n from 'i18next';

import './testI18n';
import { externalForms } from './index';
import SiteFooter from '../components/SiteFooter';
import FeedbackLink from '../components/FeedbackLink';

/**
 * The two ways of writing to the team are forms on Tally on this deployment: the footer's
 * "Contact us" and "Ideas and bugs", in the language of whoever opens them and in a new
 * tab, each address exactly as the operator wrote it — no parameter, no return page. Core's
 * own tests pin how the places use `externalForms` with the module mocked; this file pins
 * what THIS deployment puts in it, and that the real module reaches the real places.
 */
const SIX = {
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

describe('what this deployment puts in externalForms', () => {
  test('the six addresses, exactly: two forms, three languages each', () => {
    expect(externalForms).toEqual(SIX);
  });

  test('all six are Tally forms, written as a bare address with nothing added', () => {
    const urls = Object.values(externalForms).flatMap((byLanguage) => Object.values(byLanguage));

    expect(urls).toHaveLength(6);
    for (const url of urls) {
      expect(url).toMatch(/^https:\/\/tally\.so\/r\/[A-Za-z0-9]+$/);
    }
  });

  test('no two of them are the same form: a language is not pointing at another’s', () => {
    const urls = Object.values(externalForms).flatMap((byLanguage) => Object.values(byLanguage));

    expect(new Set(urls).size).toBe(6);
  });
});

describe('the real module reaches the places, in each language', () => {
  window.scrollTo = vi.fn();

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });
  afterEach(async () => {
    await act(async () => {
      await i18n.changeLanguage('en');
    });
  });

  test.each(['es', 'ca', 'en'])('in %s: "Contact us" and "Ideas and bugs"', async (language) => {
    localStorage.setItem('userCode', `U${Math.random()}`);
    globalThis.fetch = vi.fn(() =>
      Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) })
    );
    await act(async () => {
      await i18n.changeLanguage(language);
    });
    const { container } = render(
      <MemoryRouter>
        <FeedbackLink />
        <SiteFooter />
      </MemoryRouter>
    );

    const hrefs = () => [...container.querySelectorAll('a[target="_blank"]')].map((a) => a.href);
    await waitFor(() => expect(hrefs()).toHaveLength(2));
    expect(hrefs().sort()).toEqual([SIX.contact[language], SIX.feedback[language]].sort());
    // The footer does not lead to the app's own page.
    expect(container.querySelector('footer a[href="/contact"]')).toBeNull();
    expect(screen.queryByRole('link', { name: /request access/i })).toBeNull();
  });
});
