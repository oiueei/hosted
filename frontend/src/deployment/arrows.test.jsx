import { render, screen } from '@testing-library/react';
import i18n from 'i18next';
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest';

import './testI18n';
import App from '../App';
import { pageArrives, switchLanguage } from '../test/settle';
import front from './content/landing.json';
import landings from './content/landings.json';
import contributing from './content/contributing.json';
import faqEn from './content/faq/en.json';
import faqEs from './content/faq/es.json';
import faqCa from './content/faq/ca.json';
import doors from './content/doors.json';

/**
 * The arrows of the deployment's pages are decoration: a screen reader reads a link by its
 * words, and the arrow stays on the screen.
 */
const FAQ = { en: faqEn, es: faqEs, ca: faqCa };
const LANGS = ['en', 'es', 'ca'];

const PAGES = [
  ...LANGS.map((lang) => [{ en: '/', es: '/es', ca: '/ca' }[lang], lang, 'front']),
  ...Object.entries(landings.pages).flatMap(([id, page]) =>
    LANGS.map((lang) => [page.paths[lang], lang, id])
  ),
  ...LANGS.map((lang) => [contributing.paths[lang], lang, 'contributing']),
  ...LANGS.map((lang) => [doors.faq.paths[lang], lang, 'faq']),
];

// The words of the links that show an arrow on a page, besides the three at the top.
function ownArrows(page, lang) {
  if (page === 'front') return [contributing[lang].link, front[lang].news.button];
  if (page === 'contributing') return [contributing[lang].button, front[lang].news.button];
  if (page === 'faq') {
    return [
      ...FAQ[lang].filter((entry) => entry.link).map((entry) => entry.link.label),
      front[lang].news.button,
    ];
  }
  return landings.pages[page][lang].questions
    .map((q) => (q.front ? front[lang].questions.find(({ id }) => id === q.front) : q).link?.label)
    .filter(Boolean);
}

window.scrollTo = vi.fn();
globalThis.fetch = vi.fn(() =>
  Promise.resolve({ ok: false, status: 401, json: () => Promise.resolve({}) })
);

beforeEach(async () => {
  // The front page's title rotates on an interval: left to the clock it fires outside `act`.
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  localStorage.clear();
  vi.clearAllMocks();
  await i18n.changeLanguage('en');
});

afterEach(async () => {
  vi.useRealTimers();
  await switchLanguage(i18n, 'en');
});

describe('a link is read by its words and shows its arrow', () => {
  test.each(PAGES)('%s', async (path, lang, page) => {
    window.history.pushState({}, '', path);
    render(<App />);
    await pageArrives(globalThis.fetch);
    await screen.findByRole('heading', { level: 1 });

    expect(screen.queryAllByRole('link', { name: /→/ })).toEqual([]);

    const shown = screen
      .getAllByRole('link')
      .map((link) => link.textContent)
      .filter((text) => text.endsWith('→'));
    const { login, examples, try: tryIt } = front[lang].buttons;
    for (const words of [login, examples, tryIt, ...ownArrows(page, lang)]) {
      expect(shown).toContain(`${words} →`);
    }
  });
});
