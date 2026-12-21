import { readFileSync } from 'node:fs';
import { render, screen, waitFor, within } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import i18n from 'i18next';
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest';

import './testI18n';
import App from '../App';
import en from '../i18n/locales/en.json';
import es from '../i18n/locales/es.json';
import ca from '../i18n/locales/ca.json';
import content from './content/demos.json';
import front from './content/landing.json';
import { nestedTabStops } from '../test/nestedInteractive';
import { declared, rulesIn } from '../test/cssRules';

expect.extend(toHaveNoViolations);
window.scrollTo = vi.fn();

const LOCALES = { en, es, ca };

/** Where each of the ten cards leads, in the order of the page. */
const TARGETS = [
  '/library/1u1uC1',
  '/library/l1l1C1',
  '/library/N3t0C1',
  '/stall/La1aC1',
  '/stall/l0l0C1',
  '/stall/L3L3C1',
  '/shed/1u1uRe',
  '/studio/La1aOb',
  '/pool/l0l0Po',
  '/swap/l1l1Sw',
];

beforeEach(async () => {
  localStorage.clear();
  await i18n.changeLanguage('en');
  globalThis.fetch = vi.fn(() =>
    Promise.resolve({
      ok: false,
      status: 401,
      headers: { get: () => null },
      json: () => Promise.resolve({}),
    })
  );
});

const visit = async (path) => {
  window.history.pushState({}, '', path);
  const view = render(<App />);
  const lang = /^\/(es|ca)\//.exec(path)?.[1] ?? i18n.language;
  await screen.findByRole('heading', { level: 1, name: content[lang].heading });
  return view;
};

const cards = () => [...document.querySelectorAll('.demos-card')];

const LANDINGS = {
  en: ['/library-of-things', '/give-away-or-sell', '/book-order-share-swap'],
  es: ['/es/biblioteca-de-cosas', '/es/regalar-o-vender', '/es/reservar-encargar-compartir'],
  ca: ['/ca/biblioteca-de-coses', '/ca/regalar-o-vendre', '/ca/reservar-encarregar-compartir'],
};

const INTRO = {
  es: '¿Quieres echar un vistazo antes de crear tu grupo? Estos son grupos de ejemplo: sus cosas y sus personas son inventadas.',
  en: 'Want to look around before you create your group? These are example groups: their things and their people are made up.',
  ca: "Vols fer-hi un cop d'ull abans de crear el teu grup? Aquests són grups d'exemple: les seves coses i les seves persones són inventades.",
};

describe.each([
  ['/demos', 'en'],
  ['/es/demos', 'es'],
  ['/ca/demos', 'ca'],
])('%s', (path, lang) => {
  const copy = content[lang];

  test('has the three blocks and the ten groups, in its language', async () => {
    await visit(path);

    await waitFor(() => expect(document.title).toBe(copy.title));
    expect(document.querySelector('.demos')).toHaveAttribute('lang', lang);
    expect(screen.getByText(copy.intro)).toBeInTheDocument();

    // Each block's heading leads to the page of its kinds of group, in the same language.
    const headings = within(document.querySelector('.demos-content'))
      .getAllByRole('heading', { level: 2 })
      .filter((h) => h.closest('.demos-block'));
    const links = headings.map((h) => within(h).getByRole('link'));
    links.forEach((link, i) =>
      expect(link).toHaveAccessibleName([copy.blocks.lend, copy.blocks.give, copy.blocks.other][i])
    );
    expect(links.map((link) => link.getAttribute('href'))).toEqual(LANDINGS[lang]);

    const codes = content.blocks.flatMap((b) => b.groups.map((g) => g.code));
    expect(cards()).toHaveLength(10);
    cards().forEach((card, i) => {
      const words = copy.cards[codes[i]];
      expect(within(card).getByRole('heading', { level: 3 })).toHaveTextContent(words.title);
      expect(within(card).getByText(words.try)).toBeInTheDocument();
      const link = within(card).getByRole('link');
      expect(link).toHaveAccessibleName(words.verb);
      // Two cards say "Lend": the group's title is what tells them apart.
      expect(link).toHaveAccessibleDescription(words.title);
    });
  });

  test('the heading of each block is its words alone, a link with no arrow, while the buttons keep theirs', async () => {
    await visit(path);

    const headings = [...document.querySelectorAll('.demos-block h2')];
    expect(headings.map((h) => h.textContent)).toEqual(
      content.blocks.map((block) => copy.blocks[block.id])
    );
    for (const h of headings) {
      expect(h.textContent).not.toContain('→');
      expect(h.querySelector('[aria-hidden]')).toBeNull();
      expect(h.querySelectorAll('a')).toHaveLength(1);
    }
    for (const card of cards()) {
      expect(within(card).getByRole('link')).toHaveTextContent(/→$/);
    }
  });

  test('only the block with four groups takes the four-column class', async () => {
    await visit(path);

    const lists = [...document.querySelectorAll('.demos-block')].map((node) =>
      node.querySelector('ul')
    );
    for (const [i, block] of content.blocks.entries()) {
      const list = lists[i];
      expect(list).toHaveClass('demos-cards');
      expect(list.classList.contains('demos-cards--four')).toBe(block.groups.length === 4);
    }
    expect(document.querySelectorAll('.demos-cards--four')).toHaveLength(1);
    expect(document.querySelector('.demos-cards--four li')).not.toBeNull();
    expect(document.querySelectorAll('.demos-cards--four li')).toHaveLength(4);
  });

  test('the introduction is the short one, with nothing about anyone looking and trying', async () => {
    await visit(path);

    expect(screen.getByText(INTRO[lang])).toBeInTheDocument();
    expect(copy.intro).toBe(INTRO[lang]);
  });

  test('each card leads to its group', async () => {
    await visit(path);

    expect(cards().map((card) => within(card).getByRole('link').getAttribute('href'))).toEqual(
      TARGETS
    );
  });

  test.each([false, true])(
    'opens with the beta notice and the three doors of the front page, and closes with the news (session: %s)',
    async (signedIn) => {
      if (signedIn) localStorage.setItem('userCode', 'ABC123');
      await visit(path);

      const page = document.querySelector('.demos');
      expect(page.querySelector('.landing-beta')).toHaveTextContent(front[lang].beta);
      const doors = within(page.querySelector('.landing-top-buttons'));
      expect(doors.getByRole('link', { name: front[lang].buttons.login })).toHaveAttribute(
        'href',
        '/login'
      );
      expect(doors.getAllByRole('link')).toHaveLength(3);
      expect(page.querySelector('.back-link')).toBeNull();

      const news = page.querySelector('.landing-news');
      expect(news).toHaveTextContent(front[lang].news.heading);
      expect(page.querySelector('.demos-content').lastElementChild).toBe(news);
    }
  );
});

describe('a group closed to visitors', () => {
  const group = content.blocks[0].groups[0];
  beforeEach(() => {
    group.open = false;
  });
  afterEach(() => {
    group.open = true;
  });

  test.each([
    ['/demos', '/popin'],
    ['/es/demos', '/es/popin'],
    ['/ca/demos', '/ca/popin'],
  ])('%s leads to the door of its language', async (path, door) => {
    await visit(path);

    expect(within(cards()[0]).getByRole('link')).toHaveAttribute('href', door);
  });
});

describe('the page', () => {
  test('/demos follows the language already in use', async () => {
    await i18n.changeLanguage('ca');
    await visit('/demos');

    expect(document.querySelector('.demos')).toHaveAttribute('lang', 'ca');
    expect(i18n.language).toBe('ca');
  });

  test('has no accessibility violation that axe can see, and no tab stop inside another', async () => {
    await visit('/demos');

    expect(await axe(document.body)).toHaveNoViolations();
    expect(nestedTabStops(document.body)).toEqual([]);
  });

  test('says the same things in the three languages', () => {
    const shape = (value) => {
      if (value && typeof value === 'object')
        return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]));
      expect(value.trim()).not.toBe('');
      return 'text';
    };

    expect(shape(content.es)).toEqual(shape(content.en));
    expect(shape(content.ca)).toEqual(shape(content.en));
    expect(Object.keys(content.en.cards)).toHaveLength(10);
  });

  test('each card is a column that pushes its button to the bottom, 24px from the edge', () => {
    const sheet = readFileSync('src/deployment/pages/demos.css', 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );
    const card = rulesIn(sheet, '.landing .demos-card')[0];
    expect(declared(card, 'display')).toBe('flex');
    expect(declared(card, 'flex-direction')).toBe('column');
    expect(declared(card, 'padding')).toBe('24px');
    const button = rulesIn(sheet, '.landing .demos-card .landing-btn')[0];
    expect(declared(button, 'margin-top')).toBe('auto');
  });

  test('the title, the intro and the headings of the blocks are centred', () => {
    const sheet = readFileSync('src/deployment/pages/demos.css', 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );
    for (const selector of [
      '.landing .demos-hero h1',
      '.landing .demos-intro',
      '.landing .demos-block h2',
    ])
      expect(rulesIn(sheet, selector).map((body) => declared(body, 'text-align'))).toContain(
        'center'
      );
    expect(sheet).not.toMatch(/text-align:\s*left/);
  });

  test('a block of four is two columns from 768px and four from 1248px, and the others keep three', () => {
    const sheet = readFileSync('src/deployment/pages/demos.css', 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );
    const inMedia = (query) => {
      const blocks = sheet
        .split('@media ')
        .filter((block) => block.startsWith(`${query} {`))
        .filter((block) => block.split('\n}\n')[0].includes('demos-cards--four'));
      expect(blocks).toHaveLength(1);
      return blocks[0].split('\n}\n')[0];
    };
    const four = (block) => rulesIn(block, '.landing .demos-cards--four');
    expect(
      four(inMedia('(min-width: 768px)')).map((b) => declared(b, 'grid-template-columns'))
    ).toEqual(['repeat(2, 1fr)']);
    expect(
      four(inMedia('(min-width: 1248px)')).map((b) => declared(b, 'grid-template-columns'))
    ).toEqual(['repeat(4, 1fr)']);
    // No rule of its own at 992px or at the base: the one of 768px has to win there, so it comes
    // after the rules of three.
    expect(four(sheet)).toHaveLength(2);
    expect(sheet.indexOf('.demos-cards--four')).toBeGreaterThan(
      sheet.lastIndexOf('repeat(3, 1fr)')
    );
    // The rules of three are still the ones of `.demos-cards` alone.
    expect(
      rulesIn(sheet, '.landing .demos-cards').map((b) => declared(b, 'grid-template-columns'))
    ).toEqual(['1fr', 'repeat(2, 1fr)', 'repeat(3, 1fr)']);
  });

  test('the cards of the examples are painted with the colour of the lend boxes', () => {
    const sheet = readFileSync('src/deployment/pages/demos.css', 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );
    expect(declared(rulesIn(sheet, '.landing .demos-card')[0], 'background')).toBe(
      'var(--landing-lend)'
    );
  });

  test('its stylesheet hangs every rule from .landing: it stays loaded once the reader moves on', () => {
    const sheet = readFileSync('src/deployment/pages/demos.css', 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );
    const selectors = [...sheet.matchAll(/([^{}]+)\{/g)]
      .map((m) => m[1].trim())
      .filter((list) => !list.startsWith('@'))
      .flatMap((list) => list.split(',').map((s) => s.trim()));

    expect(selectors.length).toBeGreaterThan(5);
    expect(selectors.filter((s) => !/^\.landing(\s|$)/.test(s))).toEqual([]);
  });
});
