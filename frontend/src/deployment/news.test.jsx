import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import i18n from 'i18next';
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest';

import './testI18n';
import App from '../App';
import en from '../i18n/locales/en.json';
import es from '../i18n/locales/es.json';
import ca from '../i18n/locales/ca.json';
import content from './content/landing.json';

expect.extend(toHaveNoViolations);
window.scrollTo = vi.fn();

const LOCALES = { en, es, ca };
// The addresses are written out: they are the decision.
const FORMS = {
  es: 'https://tally.so/r/gb52KN',
  ca: 'https://tally.so/r/RWzEWv',
  en: 'https://tally.so/r/WJAx2L',
};

const visit = (path) => {
  window.history.pushState({}, '', path);
  return render(<App />);
};

beforeEach(async () => {
  // The front page's title rotates on an interval: left to the clock, a slow axe run in the CI
  // lets it fire outside `act`.
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  localStorage.clear();
  await i18n.changeLanguage('en');
  globalThis.fetch = vi.fn(() =>
    Promise.resolve({
      ok: false,
      status: 401,
      headers: { get: () => null },
      json: async () => ({}),
    })
  );
});

afterEach(() => {
  vi.useRealTimers();
});

describe('the news block at the end of the front page', () => {
  test.each([
    ['/', 'en'],
    ['/es', 'es'],
    ['/ca', 'ca'],
  ])('%s: heading, line and a button to the Tally form in a new tab (%s)', async (path, lang) => {
    const { container } = visit(path);
    const news = content[lang].news;

    const heading = await screen.findByRole('heading', { level: 2, name: news.heading });
    expect(news.form).toBe(FORMS[lang]);
    const founder = container.querySelector('.landing-founder');
    expect(
      founder.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(screen.getByText(news.text)).toBeInTheDocument();

    const button = await screen.findByRole('link', {
      name: `${news.button}. ${LOCALES[lang].common.opensInNewTab}`,
    });
    expect(button).toHaveAttribute('href', FORMS[lang]);
    expect(button).toHaveAttribute('target', '_blank');
    expect(button).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(button).toHaveAttribute('rel', expect.stringContaining('noreferrer'));
    // The address is typed in Tally: nothing to type here.
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  test('it has no accessibility violations', async () => {
    const { container } = visit('/');
    await screen.findByRole('heading', { level: 2, name: content.en.news.heading });

    expect(await axe(container)).toHaveNoViolations();
  });

  test('the button is as wide as its box below 992px, not only on a phone', () => {
    const css = readFileSync('src/deployment/pages/landing.css', 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );
    const media = css.match(/@media \(max-width: 991px\) \{([\s\S]*?\n\})\n/)?.[1] ?? '';

    expect(media).toMatch(/\.landing \.landing-news \.landing-news-btn\s*\{[^}]*width:\s*100%/);
  });
});
