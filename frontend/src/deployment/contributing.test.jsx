import { readFileSync } from 'node:fs';
import { render, screen, within } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import i18n from 'i18next';
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest';

import './testI18n';
import App from '../App';
import en from '../i18n/locales/en.json';
import es from '../i18n/locales/es.json';
import ca from '../i18n/locales/ca.json';
import content from './content/contributing.json';
import front from './content/landing.json';
import { externalForms } from './index';

expect.extend(toHaveNoViolations);
window.scrollTo = vi.fn();

const LOCALES = { en, es, ca };
// The addresses are written out: they are the decision, and the search results hold them.
const ADDRESSES = [
  ['/contributing', 'en'],
  ['/es/colabora', 'es'],
  ['/ca/col-labora', 'ca'],
];

const reply = (status = 200, body = {}) =>
  Promise.resolve({
    ok: status < 400,
    status,
    headers: { get: () => null },
    json: () => Promise.resolve(body),
  });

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
  globalThis.fetch = vi.fn((url) => reply(String(url).includes('/contact/') ? 200 : 401));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('the page to contribute', () => {
  test.each(ADDRESSES)(
    '%s is the page in %s, with its h1 and its h2, the news last',
    async (path, lang) => {
      const copy = content[lang];
      const { container } = visit(path);

      expect(await screen.findByRole('heading', { level: 1, name: copy.heading })).toBeVisible();
      const h2 = within(container).getAllByRole('heading', { level: 2 });
      expect(h2.map((node) => node.textContent)).toEqual([
        copy.helpHeading,
        copy.codeHeading,
        copy.writeHeading,
        front[lang].news.heading,
      ]);
      expect(screen.getAllByRole('listitem')).toHaveLength(copy.help.length);
      expect(document.title).toBe(copy.title);
    }
  );

  test.each(ADDRESSES)(
    '%s: only the first h2 is the red lead heading, in %s',
    async (path, lang) => {
      const { container } = visit(path);
      await screen.findByRole('heading', { level: 1, name: content[lang].heading });

      const [first] = container.querySelectorAll('h2');
      expect(first).toHaveClass('landing-lead');
      expect(first).toHaveTextContent(content[lang].helpHeading);
      expect(container.querySelectorAll('h2.landing-lead')).toHaveLength(1);
    }
  );

  test.each(ADDRESSES)(
    '%s: the news come right after the way to write to us',
    async (path, lang) => {
      const { container } = visit(path);
      await screen.findByRole('heading', { level: 1, name: content[lang].heading });

      const sections = [...container.querySelector('.landing-content').children];
      const write = sections.findIndex(
        (node) => node.querySelector('h2')?.textContent === content[lang].writeHeading
      );
      expect(write).toBeGreaterThan(-1);
      expect(sections[write + 1]).toHaveClass('landing-news');
      expect(sections[write + 1]).toBe(sections.at(-1));
    }
  );

  test.each(ADDRESSES)(
    '%s: the way to write is the contact form on Tally, in a new tab',
    async (path, lang) => {
      visit(path);

      const link = await screen.findByRole('link', {
        name: new RegExp(`^${content[lang].button}`),
      });
      expect(link).toHaveAttribute('href', externalForms.contact[lang]);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
      expect(link).toHaveAccessibleName(
        `${content[lang].button}. ${LOCALES[lang].common.opensInNewTab}`
      );
      expect(screen.queryByRole('textbox')).toBeNull();
    }
  );

  test.each(ADDRESSES)(
    '%s: the five points are cards, without bold, and there is no way back arrow',
    async (path, lang) => {
      const { container } = visit(path);
      await screen.findByRole('heading', { level: 1, name: content[lang].heading });

      const cards = [...container.querySelectorAll('.kind-cards .landing-card')];
      expect(cards.map((card) => card.textContent)).toEqual(content[lang].help);
      expect(container.querySelector('strong')).toBeNull();
      expect(container.querySelector('.back-link')).toBeNull();
      expect(container.querySelector('.landing-beta')).not.toBeNull();
    }
  );

  test('the button is as wide as its box below 992px, not only on a phone', () => {
    const css = readFileSync('src/deployment/pages/landing.css', 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );
    const media = css.match(/@media \(max-width: 991px\) \{([\s\S]*?\n\})\n/g) ?? [];

    expect(
      media.some((block) =>
        /\.landing \.contributing-text \.contributing-btn\s*\{[^}]*align-self:\s*stretch/.test(
          block
        )
      )
    ).toBe(true);
  });

  test('it has no accessibility violations', async () => {
    const { container } = visit('/contributing');
    await screen.findByRole('heading', { level: 1, name: content.en.heading });

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('the front page links to it', () => {
  test.each([
    ['/', 'en', '/contributing'],
    ['/es', 'es', '/es/colabora'],
    ['/ca', 'ca', '/ca/col-labora'],
  ])('%s: the last words of the commitment lead to %s', async (path, lang, target) => {
    visit(path);

    const link = await screen.findByRole('link', { name: `${content[lang].link} →` });
    expect(link).toHaveAttribute('href', target);
    expect(link.parentElement.tagName).toBe('P');
    expect(link.parentElement.lastElementChild).toBe(link);
  });
});
