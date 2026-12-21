import { readdirSync, readFileSync } from 'node:fs';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import i18n from 'i18next';
import { MemoryRouter } from 'react-router';
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest';

import './testI18n';
import App from '../App';
import en from '../i18n/locales/en.json';
import es from '../i18n/locales/es.json';
import ca from '../i18n/locales/ca.json';
import content from './content/landing.json';
import LandingPage from './pages/LandingPage';
import { externalForms, visitorHome } from './index';
import { declared, rulesIn } from '../test/cssRules';

expect.extend(toHaveNoViolations);
window.scrollTo = vi.fn();

const json = (body, status = 200) =>
  Promise.resolve({
    ok: status < 400,
    status,
    headers: { get: () => null },
    json: () => Promise.resolve(body),
  });

/** A visitor by default: every call is refused, as it is with no session. */
const asVisitor = () => {
  globalThis.fetch = vi.fn(() => json({}, 401));
};

beforeEach(async () => {
  // The title of the page rotates on an interval: left to the clock, a test that takes three
  // seconds (axe on a slow machine) gets a state update outside `act`. The tests of the
  // rotation install their own fake timers and drive it.
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  localStorage.clear();
  await i18n.changeLanguage('en');
  asVisitor();
});

afterEach(() => {
  vi.useRealTimers();
  delete window.matchMedia;
});

const visit = (path) => {
  window.history.pushState({}, '', path);
  return render(<App />);
};

const title = () => screen.findByRole('heading', { level: 1 });
const fullName = (lang) => `${content[lang].h1.lead} ${content[lang].phrases[0]}`;

describe('the front page is at /, /es and /ca, and at /about', () => {
  test('it is what this deployment shows a visitor at /', () => {
    expect(visitorHome).not.toBeNull();
  });

  test.each([
    ['/', 'en'],
    ['/es', 'es'],
    ['/ca', 'ca'],
    ['/about', 'en'],
  ])('%s is the page in %s, with its title and three doors', async (path, lang) => {
    visit(path);

    expect(await title()).toHaveAccessibleName(fullName(lang));
    await waitFor(() => expect(document.title).toBe(content[lang].title));

    const { buttons } = content[lang];
    for (const [name, href] of [
      [buttons.login, '/login'],
      [buttons.examples, `${path === '/es' || path === '/ca' ? path : ''}/demos`],
      [buttons.try, `${path === '/es' || path === '/ca' ? path : ''}/popin`],
    ]) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
    }
    expect(screen.getByText(content[lang].beta)).toBeInTheDocument();
  });

  test.each(['es', 'ca'])(
    'the address /%s sets the language of the app, and keeps it',
    async (l) => {
      visit(`/${l}`);
      await title();
      await waitFor(() => expect(i18n.language).toBe(l));
      expect(document.querySelector('.landing')).toHaveAttribute('lang', l);
    }
  );

  test('/ follows the language already in use, and leaves it alone', async () => {
    await i18n.changeLanguage('ca');
    visit('/');
    expect(await title()).toHaveAccessibleName(fullName('ca'));
    expect(i18n.language).toBe('ca');
  });

  test('with a session / is still the Home, and /about, /es and /ca still show the page', async () => {
    localStorage.setItem('userCode', 'ABC123');
    globalThis.fetch = vi.fn((url) => {
      if (String(url).includes('/auth/me/')) return json({ code: 'ABC123', name: 'Lala' });
      if (String(url).includes('/collections/') && !String(url).includes('invited'))
        return json({ results: [], next: null });
      return json([]);
    });

    const home = visit('/');
    expect(
      await screen.findByRole('heading', { name: en.userPage.myCollections })
    ).toBeInTheDocument();
    expect(document.querySelector('.landing')).toBeNull();
    home.unmount();

    for (const [path, lang] of [
      ['/about', 'en'],
      ['/es', 'es'],
      ['/ca', 'ca'],
    ]) {
      const page = visit(path);
      await waitFor(async () => expect(await title()).toHaveAccessibleName(fullName(lang)));
      page.unmount();
    }
  });

  test('the footer of the page leads to it as "What OIUEEI is"', async () => {
    visit('/about');
    await title();
    expect(screen.getByRole('link', { name: en.footer.about })).toHaveAttribute('href', '/about');
  });
});

describe('the rotating line of the title', () => {
  const mount = () =>
    render(
      <MemoryRouter initialEntries={['/']}>
        <LandingPage />
      </MemoryRouter>
    );
  const shown = () => document.querySelector('.landing-phrase.is-current').textContent;
  const advance = (ms) => act(() => vi.advanceTimersByTime(ms));

  test('goes through the six, every three seconds, and starts again', () => {
    vi.useFakeTimers();
    mount();
    const { phrases } = content.en;
    expect(phrases).toHaveLength(6);

    for (const phrase of [...phrases, phrases[0]]) {
      expect(shown()).toBe(phrase);
      advance(3000);
    }
  });

  const mockupShown = () => document.querySelector('img.landing-screens');
  // The phrases and the mockups of landing.json go in the same order: library, stall, shed,
  // studio, pool (the van) and swap.
  const KIND_OF_PHRASE = ['library', 'stall', 'shed', 'studio', 'pool', 'swap'];

  test('the title reads the same whatever is shown, and nothing is announced', () => {
    vi.useFakeTimers();
    mount();
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1).toHaveAccessibleName(fullName('en'));
    advance(3000);
    expect(h1).toHaveAccessibleName(fullName('en'));
    expect(document.querySelector('.landing-rotator')).toHaveAttribute('aria-hidden', 'true');
    // The turning itself says nothing: the one live region is empty.
    expect(document.querySelector('.landing [aria-live]').textContent).toBe('');
  });

  test('the phrase and the mockup change together, in the order of the phrases', () => {
    vi.useFakeTimers();
    mount();

    for (let i = 0; i <= 6; i += 1) {
      const kind = KIND_OF_PHRASE[i % 6];
      expect(shown()).toBe(content.en.phrases[i % 6]);
      expect(mockupShown()).toHaveAccessibleName(content.en.mockups[kind]);
      expect(mockupShown().getAttribute('src')).toMatch(new RegExp(`${kind}-en\\.webp$`));
      advance(3000);
    }
  });

  test('the buttons come under the mockup, rolling and paused', () => {
    mount();
    const after = () =>
      mockupShown().compareDocumentPosition(document.querySelector('.landing-controls'));
    expect(after() & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: content.en.pause }));
    expect(screen.getByRole('button', { name: content.en.next })).toBeInTheDocument();
    expect(after() & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  test('only the mockup on screen has a src', () => {
    mount();

    expect(
      document.querySelectorAll(
        '.landing img[src*="mockups"], .landing img[src*=".webp"]:not(.landing-control-image)'
      )
    ).toHaveLength(1);
    expect(document.querySelectorAll('.landing-screens')).toHaveLength(1);
  });

  test('the next mockup is asked for as soon as the current one shows, not all six at once', () => {
    vi.useFakeTimers();
    const asked = [];
    const RealImage = globalThis.Image;
    globalThis.Image = class {
      set src(value) {
        asked.push(value);
      }
    };
    try {
      mount();
      expect(asked).toHaveLength(1);
      expect(asked[0]).toMatch(/stall-en\.webp$/);
      advance(3000);
      expect(asked).toHaveLength(2);
      expect(asked[1]).toMatch(/shed-en\.webp$/);
    } finally {
      globalThis.Image = RealImage;
    }
  });

  test('rolling there is only Pause; Pause stops it and offers Next and Play, with one phrase', () => {
    vi.useFakeTimers();
    mount();
    expect(screen.queryByRole('button', { name: content.en.next })).toBeNull();
    expect(screen.queryByRole('button', { name: content.en.play })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: content.en.pause }));

    expect(screen.queryByRole('button', { name: content.en.pause })).toBeNull();
    const buttons = screen.getAllByRole('button').map((b) => b.textContent);
    expect(buttons.indexOf(content.en.next)).toBeGreaterThan(-1);
    expect(buttons.indexOf(content.en.next)).toBe(buttons.indexOf(content.en.play) - 1);
    expect(document.querySelectorAll('.landing-phrase.is-current')).toHaveLength(1);
    advance(9000);
    expect(shown()).toBe(content.en.phrases[0]);
  });

  test('Next goes one on, phrase and mockup, stays paused and announces the new phrase', () => {
    vi.useFakeTimers();
    mount();
    fireEvent.click(screen.getByRole('button', { name: content.en.pause }));

    fireEvent.click(screen.getByRole('button', { name: content.en.next }));

    expect(shown()).toBe(content.en.phrases[1]);
    expect(mockupShown()).toHaveAccessibleName(content.en.mockups.stall);
    expect(document.querySelector('.landing [aria-live="polite"]').textContent).toBe(
      content.en.phrases[1]
    );
    advance(9000);
    expect(shown()).toBe(content.en.phrases[1]);
    expect(screen.getByRole('button', { name: content.en.play })).toBeInTheDocument();
  });

  test('Next from the last one comes back to the first', () => {
    vi.useFakeTimers();
    mount();
    fireEvent.click(screen.getByRole('button', { name: content.en.pause }));
    for (let i = 0; i < 6; i += 1)
      fireEvent.click(screen.getByRole('button', { name: content.en.next }));

    expect(shown()).toBe(content.en.phrases[0]);
    expect(mockupShown()).toHaveAccessibleName(content.en.mockups.library);
  });

  test('Play sets it going again, from the phrase it stopped at', () => {
    vi.useFakeTimers();
    mount();
    fireEvent.click(screen.getByRole('button', { name: content.en.pause }));
    fireEvent.click(screen.getByRole('button', { name: content.en.next }));

    fireEvent.click(screen.getByRole('button', { name: content.en.play }));
    expect(screen.getByRole('button', { name: content.en.pause })).toBeInTheDocument();
    expect(document.querySelector('.landing [aria-live]').textContent).toBe('');
    advance(3000);

    expect(shown()).toBe(content.en.phrases[2]);
    expect(mockupShown()).toHaveAccessibleName(content.en.mockups.shed);
  });

  test('the focus follows: Pause to Next, Play to Pause', () => {
    vi.useFakeTimers();
    mount();

    fireEvent.click(screen.getByRole('button', { name: content.en.pause }));
    expect(screen.getByRole('button', { name: content.en.next })).toHaveFocus();

    fireEvent.click(screen.getByRole('button', { name: content.en.play }));
    expect(screen.getByRole('button', { name: content.en.pause })).toHaveFocus();
  });

  test('a reader who asked for less motion finds it paused, with Next and Play', () => {
    window.matchMedia = vi.fn((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    vi.useFakeTimers();
    mount();

    expect(screen.getByRole('button', { name: content.en.next })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: content.en.play })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: content.en.pause })).toBeNull();
    advance(9000);
    expect(shown()).toBe(content.en.phrases[0]);
  });
});

describe("the founder's note", () => {
  const sheet = readFileSync('src/deployment/pages/landing.css', 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    ''
  );

  test.each(['en', 'es', 'ca'])('has one paragraph and a closing line, in %s', async (lang) => {
    visit(lang === 'en' ? '/about' : `/${lang}`);
    await waitFor(async () => expect(await title()).toHaveAccessibleName(fullName(lang)));
    const text = document.querySelector('.landing-founder-text');
    const { paragraphs, closing, signature } = content[lang].founder;
    expect(paragraphs).toHaveLength(1);
    expect(
      [...text.querySelectorAll('p:not(.landing-founder-closing)')].map((p) => p.textContent)
    ).toEqual(paragraphs);
    // The sentence is bold and the signature regular, in the one paragraph.
    const last = text.querySelector('p.landing-founder-closing');
    expect(last.querySelector('strong').textContent).toBe(closing);
    // The signature goes on the line below, after a break, with no space before it.
    const br = last.querySelector('br');
    expect(br.previousSibling).toBe(last.querySelector('strong'));
    expect(br.nextSibling.textContent).toBe(signature);
    expect(last.textContent).toBe(`${closing}${signature}`);
    expect(text.querySelectorAll('p')).toHaveLength(2);
  });

  // The two paragraphs the note had, word for word, written here so that a lost word shows.
  const BEFORE = {
    en: [
      'I started OIUEEI a few months ago, first at night and at weekends, and in recent months full time.',
      "Fifteen years ago I watched a TED talk where the speaker said that people don't want a drill: they want a hole in the wall. The idea stayed with me. Working with Claude Code let me finally build it. It is online now as an open-source app anyone can host, and as this hosted version, where your group is up and running in ten minutes without you having to worry about a thing.",
    ],
    es: [
      'Empecé OIUEEI hace unos meses, primero de noche y los fines de semana, y los últimos meses a tiempo completo.',
      'Hace quince años vi una charla TED en la que decían que la gente no quiere un taladro: quiere un agujero en la pared. La idea se me quedó. Trabajar con Claude Code me ha permitido construirla por fin. Ya está en línea como app de código abierto que cualquiera puede alojar, y como esta versión alojada, donde tu grupo está en marcha en diez minutos sin que tengas que preocuparte de nada.',
    ],
    ca: [
      'Vaig començar OIUEEI fa uns mesos, primer de nit i els caps de setmana, i els darrers mesos a temps complet.',
      "Fa quinze anys vaig veure una xerrada TED en què deien que la gent no vol un trepant: vol un forat a la paret. La idea se'm va quedar. Treballar amb Claude Code m'ha permès construir-la per fi. Ja és en línia com a app de codi obert que qualsevol pot allotjar, i com aquesta versió allotjada, on el teu grup funciona en deu minuts sense que t'hagis de preocupar de res.",
    ],
  };

  test.each(['en', 'es', 'ca'])(
    'the paragraph is the former two joined by a space, in %s',
    (lang) => {
      expect(content[lang].founder.paragraphs).toEqual([BEFORE[lang].join(' ')]);
    }
  );

  test('sets the title at 27/700 and the text at 18/28, the closing at 19/28', () => {
    const title = rulesIn(sheet, '.landing .landing-founder-text h2').find((b) =>
      declared(b, 'font-size')
    );
    expect(declared(title, 'font-size')).toBe('27px');
    expect(declared(title, 'font-weight')).toBe('700');
    expect(declared(title, 'line-height')).toBe('1.2');
    const text = rulesIn(sheet, '.landing .landing-founder-text p');
    expect(declared(text[0], 'font-size')).toBe('18px');
    expect(declared(text[0], 'line-height')).toBe('28px');
    const closing = rulesIn(sheet, '.landing .landing-founder-text .landing-founder-closing');
    expect(declared(closing[0], 'font-size')).toBe('19px');
    expect(declared(closing[0], 'line-height')).toBe('28px');
  });
  test('is as wide as the picture, with 1.5 lines and 8px between options', () => {
    const list = rulesIn(sheet, '.landing .landing-control-list')[0];
    expect(declared(list, 'max-width')).toBe('976px');
    expect(declared(list, 'line-height')).toBe('1.5');
    expect(declared(list, 'display')).toBe('flex');
    expect(declared(list, 'flex-direction')).toBe('column');
    expect(declared(list, 'gap')).toBe('8px');
  });
});

describe('the footer, centred on the landings', () => {
  const sheet = readFileSync('src/deployment/pages/landing.css', 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    ''
  );
  const rules = [...sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, list, body]) => ({
      selectors: list
        .replace(/@media[^{]*$/, '')
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      body,
    }))
    .filter(({ selectors }) => selectors.some((x) => x.includes('site-footer')));
  const ROOT = '#root:has(.landing)';

  test('every selection of the footer starts from a root that holds a landing', () => {
    expect(rules.length).toBeGreaterThanOrEqual(7);
    for (const { selectors } of rules) {
      for (const selector of selectors) expect(selector.startsWith(`${ROOT} `)).toBe(true);
    }
  });

  test('none of them reaches /popin, which wears no landing', () => {
    expect(sheet.slice(sheet.indexOf('.site-footer')).toLowerCase()).not.toContain('popin');
  });

  test('centres the text, the line and the first link', () => {
    const only = (selector) => rulesIn(sheet, `${ROOT} ${selector}`);
    expect(declared(only('.site-footer')[0], 'text-align')).toBe('center');
    expect(declared(only('.site-footer-links a:first-child')[0], 'padding-left')).toBe(
      'var(--spacing-2-xs)'
    );
    expect(declared(only('.site-footer-inner')[0], 'justify-content')).toBe('center');
    expect(declared(only('.site-footer-links--faq')[0], 'justify-content')).toBe('center');
    expect(
      declared(only('.site-footer-links--faq > .site-footer-break + a')[0], 'padding-left')
    ).toBe('var(--spacing-2-xs)');
  });

  test('puts "Back to top" on a line of its own, centred', () => {
    const only = (selector) => rulesIn(sheet, `${ROOT} ${selector}`);
    const after = only('.site-footer-inner::after')[0];
    expect(declared(after, 'flex-basis')).toBe('100%');
    expect(declared(after, 'order')).toBe('1');
    const top = only('.site-footer-top');
    expect(top.map((b) => declared(b, 'order')).filter(Boolean)).toEqual(['2']);
    expect(top.some((b) => /margin:[^;]*\bauto\b/.test(b))).toBe(true);
    expect(top.some((b) => declared(b, 'margin-left') === 'auto')).toBe(true);
    expect(top.some((b) => declared(b, 'margin-right') === 'auto')).toBe(true);
  });
});

describe('what the page says', () => {
  test('the Spanish heading of the ways fits one line, and the other two keep theirs', () => {
    expect(content.es.waysHeading).toBe(
      'Seis maneras de compartir: de la biblioteca a la segunda mano'
    );
    expect(content.en.waysHeading).toBe(
      'Six ways to share: from a library of things to second-hand'
    );
    expect(content.ca.waysHeading).toBe(
      'Sis maneres de compartir: de la biblioteca de coses a la segona mà'
    );
  });

  test.each([
    ['es', 'una biblioteca de cosas…'],
    ['ca', 'una biblioteca de coses…'],
    ['en', 'a library of things…'],
  ])('the library of things comes first in %s', (lang, phrase) => {
    // The first phrase is the whole title for whoever cannot see it turn.
    expect(content[lang].phrases[0]).toBe(phrase);
    expect(content[lang].ways.map((way) => way.kind).slice(0, 2)).toEqual(['LIBRARY', 'STALL']);
  });

  test.each(['es', 'ca', 'en'])(
    'the title is one lead and phrases that each end in an ellipsis, in %s',
    (lang) => {
      expect(Object.keys(content[lang].h1)).toEqual(['lead']);
      for (const phrase of content[lang].phrases) {
        expect(phrase.endsWith('\u2026')).toBe(true);
        expect(phrase).not.toMatch(/[,.]$/);
      }
    }
  );

  test('six ways, three questions with the first open, and who to write to', async () => {
    visit('/about');
    await title();
    const page = document.querySelector('.landing');

    const ways = within(page.querySelector('.landing-cards')).getAllByRole('heading', { level: 3 });
    expect(ways.map((h) => h.textContent)).toEqual(content.en.ways.map((w) => w.title));

    const questions = [...page.querySelectorAll('details')];
    expect(questions.map((d) => d.open)).toEqual([true, false, false]);
    expect(questions.map((d) => d.querySelector('summary h3').textContent)).toEqual(
      content.en.questions.map((q) => q.q)
    );
    expect(screen.getByRole('link', { name: /Read the conditions/ })).toHaveAttribute(
      'href',
      '/legal'
    );

    expect(within(page).getByRole('link', { name: content.en.more.faq })).toHaveAttribute(
      'href',
      '/faq'
    );
    const write = within(page).getByRole('link', { name: /^Write to us/ });
    expect(write).toHaveAttribute('href', externalForms.contact.en);
    expect(write).toHaveAttribute('target', '_blank');

    expect(screen.getByRole('img', { name: content.en.founder.photoAlt })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: content.en.mockups.library })).toBeInTheDocument();
  });

  // The addresses are written out, as in the test of those pages.
  test.each([
    [
      '/about',
      'en',
      '/library-of-things',
      '/give-away-or-sell',
      '/book-order-share-swap',
      '/for-organisations',
    ],
    [
      '/es',
      'es',
      '/es/biblioteca-de-cosas',
      '/es/regalar-o-vender',
      '/es/reservar-encargar-compartir',
      '/es/para-entidades',
    ],
    [
      '/ca',
      'ca',
      '/ca/biblioteca-de-coses',
      '/ca/regalar-o-vendre',
      '/ca/reservar-encarregar-compartir',
      '/ca/per-a-entitats',
    ],
  ])('%s leads to the page of each kind of group in %s', async (path, lang, ...targets) => {
    visit(path);
    await title();

    const { detailHeading, details } = content[lang];
    const section = screen.getByRole('heading', { name: detailHeading }).closest('section');
    const links = within(section).getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual(targets);
    details.forEach((detail, i) => {
      expect(links[i]).toHaveAccessibleName(detail.button);
      expect(within(section).getByText(detail.text)).toBeInTheDocument();
    });
  });

  test('has no accessibility violation that axe can see', async () => {
    visit('/about');
    await title();
    expect(await axe(document.body)).toHaveNoViolations();
  });
});

// jsdom lays nothing out: what is pinned is what the stylesheet declares, and the elements it
// declares it for.
describe('the grid of the four cards that lead further', () => {
  const sheet = readFileSync('src/deployment/pages/landing.css', 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    ''
  );
  const columnsIn = (media, selector) => {
    const blocks = media
      ? [
          ...sheet.matchAll(
            new RegExp(`@media \\(${media}\\) \\{((?:[^{}]*\\{[^{}]*\\})*)\\s*\\}`, 'g')
          ),
        ].map((match) => match[1])
      : [sheet.replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '')];
    return blocks
      .flatMap((block) => rulesIn(block, selector))
      .map((body) => declared(body, 'grid-template-columns'))
      .filter(Boolean);
  };

  test('is one a row under 768px, two from it and four from 992px', () => {
    expect(columnsIn(null, '.landing .landing-cards')).toEqual(['1fr']);
    expect(columnsIn('min-width: 768px', '.landing .landing-cards')).toEqual(['repeat(2, 1fr)']);
    expect(columnsIn('min-width: 992px', '.landing .landing-cards.landing-detail')).toEqual([
      'repeat(4, 1fr)',
    ]);
    expect(columnsIn(null, '.landing .landing-cards.landing-detail')).toEqual([]);
    expect(columnsIn('min-width: 768px', '.landing .landing-cards.landing-detail')).toEqual([]);
  });

  test('is what those cards wear', async () => {
    visit('/about');
    await title();

    const grid = document.querySelector('.landing-detail');
    expect(grid).toHaveClass('landing-cards');
    expect(grid.children).toHaveLength(4);
  });
});

const KINDS = ['library', 'stall', 'shed', 'studio', 'pool', 'swap'];

describe('the mockups', () => {
  // cwebp writes a picture with transparency as an extended file (`VP8X`), whose header
  // holds the width and the height, each one less, in three bytes.
  const size = (name) => {
    const file = readFileSync(`src/deployment/assets/mockups/${name}.webp`);
    expect(file.toString('ascii', 12, 16)).toBe('VP8X');
    return [file.readUIntLE(24, 3) + 1, file.readUIntLE(27, 3) + 1];
  };

  test.each(['en', 'es', 'ca'])('%s has a description of each of the six mockups', (lang) => {
    expect(Object.keys(content[lang].mockups)).toEqual(KINDS);
    for (const kind of KINDS) expect(content[lang].mockups[kind].length).toBeGreaterThan(40);
  });

  test.each([
    ['/about', 'en'],
    ['/es', 'es'],
    ['/ca', 'ca'],
  ])(
    '%s shows a mockup of its language, at one and two pixels per CSS pixel',
    async (path, lang) => {
      visit(path);
      await title();

      const mockup = await screen.findByRole('img', { name: content[lang].mockups.library });
      expect(mockup.getAttribute('src')).toMatch(new RegExp(`library-${lang}\\.webp$`));
      const set = mockup.getAttribute('srcset').split(', ');
      expect(set).toHaveLength(2);
      expect(set[0]).toMatch(new RegExp(`library-${lang}\\.webp 1x$`));
      expect(set[1]).toMatch(new RegExp(`library-${lang}(@|%40)2x\\.webp 2x$`));
    }
  );

  test.each(KINDS.flatMap((kind) => ['en', 'es', 'ca'].map((lang) => [kind, lang])))(
    'the %s mockup in %s is 976 by 856 and its 2x file twice that',
    (kind, lang) => {
      expect(size(`${kind}-${lang}`)).toEqual([976, 856]);
      expect(size(`${kind}-${lang}@2x`)).toEqual([1952, 1712]);
    }
  );

  test('the page declares the size of the 1x file, so nothing moves while it loads', async () => {
    visit('/about');
    await title();

    const mockup = await screen.findByRole('img', { name: content.en.mockups.library });
    expect(mockup).toHaveAttribute('width', '976');
    expect(mockup).toHaveAttribute('height', '856');
  });

  // The old pictures of the app's screens were replaced by these, and PNGs weigh five times
  // what WebP files do: only WebP is kept.
  test('the mockups are kept as WebP only, and the old screens are gone', () => {
    const files = readdirSync('src/deployment/assets/mockups').sort();
    expect(files).toEqual(
      KINDS.flatMap((kind) =>
        ['ca', 'en', 'es'].flatMap((lang) => [`${kind}-${lang}.webp`, `${kind}-${lang}@2x.webp`])
      ).sort()
    );
    expect(
      readdirSync('src/deployment/assets').filter((n) => n.startsWith('landing-screens'))
    ).toEqual([]);
  });
});

describe('the copy', () => {
  const shape = (value) => {
    if (Array.isArray(value)) return value.map(shape);
    if (value && typeof value === 'object')
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]));
    expect(typeof value).toBe('string');
    expect(value.trim()).not.toBe('');
    return 'text';
  };

  test('says the same things in the three languages', () => {
    expect(Object.keys(content)).toEqual(['en', 'es', 'ca']);
    expect(shape(content.es)).toEqual(shape(content.en));
    expect(shape(content.ca)).toEqual(shape(content.en));
  });

  test.each([
    ['en', en],
    ['es', es],
    ['ca', ca],
  ])("%s repeats the app's own words where it uses them", (lang, locale) => {
    expect(content[lang].beta).toBe(locale.common.betaNotice);
    // The card of the shared things is worded shorter on the front page, on purpose.
    for (const way of content[lang].ways.filter((w) => w.kind !== 'POOL')) {
      expect(way.text).toBe(locale.kinds[way.kind].what);
    }
  });
});

describe("the page's stylesheet", () => {
  test('hangs every rule from .landing: it stays loaded once the reader moves on', () => {
    const sheet = readFileSync('src/deployment/pages/landing.css', 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );
    const selectors = [...sheet.matchAll(/([^{}]+)\{/g)]
      .map((m) => m[1].trim())
      .filter((list) => !list.startsWith('@'))
      .flatMap((list) => list.split(',').map((s) => s.trim()));

    expect(selectors.length).toBeGreaterThan(40);
    // The shared footer sits outside `.landing`, so its rules hang from the root that holds one.
    expect(selectors.filter((s) => !/^(\.landing|#root:has\(\.landing\))(\s|$)/.test(s))).toEqual(
      []
    );
  });
});

// The help page and the open door have an address per language: a page in one links to that one.
describe('the links of a page in one language stay in it', () => {
  test.each(['es', 'ca'])('/%s leads to its own help page and door', async (lang) => {
    visit(`/${lang}`);
    await title();

    const page = document.querySelector('.landing');
    expect(within(page).getByRole('link', { name: content[lang].more.faq })).toHaveAttribute(
      'href',
      `/${lang}/faq`
    );
    expect(within(page).getByRole('link', { name: content[lang].buttons.try })).toHaveAttribute(
      'href',
      `/${lang}/popin`
    );
    expect(page.querySelector('a[href="/faq"], a[href="/popin"]')).toBeNull();
  });
});

describe('the rows of cards', () => {
  const read = (name) =>
    readFileSync(`src/deployment/pages/${name}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

  test.each([
    ['landing.css', '.landing .landing-cards'],
    ['landing.css', '.landing .kind-cards'],
    ['demos.css', '.landing .demos-cards'],
  ])('%s does not shrink the cards of %s to their own height', (file, selector) => {
    // A row of the grid is as tall as its tallest card only while the grid does not align
    // its items to the start.
    const alignments = rulesIn(read(file), selector)
      .map((body) => declared(body, 'align-items'))
      .filter(Boolean);
    expect(alignments.filter((value) => value !== 'stretch')).toEqual([]);
  });
});

describe('the news block', () => {
  const sheet = readFileSync('src/deployment/pages/landing.css', 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    ''
  );
  const bodies = (selector) => rulesIn(sheet, selector);

  test('sits on the page itself: no background and no padding, at any width', () => {
    const box = bodies('.landing .landing-news');
    expect(box.length).toBeGreaterThan(0);
    for (const body of box) {
      expect(declared(body, 'background')).toBeFalsy();
      expect(declared(body, 'background-color')).toBeFalsy();
      expect(declared(body, 'padding')).toBeFalsy();
    }
  });

  test('centres the title, the text and the button', () => {
    const box = bodies('.landing .landing-news').map((b) => declared(b, 'align-items'));
    expect(box).toContain('center');
    const text = bodies('.landing .landing-news h2').concat(bodies('.landing .landing-news p'));
    expect(text.map((b) => declared(b, 'text-align')).filter(Boolean)).toEqual(
      Array(2).fill('center')
    );
  });

  test('sizes the title like a card heading on desktop and the text at 18/28', () => {
    const title = bodies('.landing .landing-news h2').find((b) => declared(b, 'font-size'));
    expect(declared(title, 'font-size')).toBe('27px');
    expect(declared(title, 'font-weight')).toBe('700');
    expect(declared(title, 'line-height')).toBe('1.2');
    const text = bodies('.landing .landing-news p').find((b) => declared(b, 'font-size'));
    expect(declared(text, 'font-size')).toBe('18px');
    expect(declared(text, 'line-height')).toBe('28px');
  });
});

describe('the block of the thirteen options', () => {
  const size = (name) => {
    const file = readFileSync(`src/deployment/assets/az/${name}.webp`);
    expect(file.toString('ascii', 12, 16)).toBe('VP8X');
    return [file.readUIntLE(24, 3) + 1, file.readUIntLE(27, 3) + 1];
  };
  // One scale for the three: a third of the source PNGs.
  const SIZE = { es: [1062, 470], en: [958, 470], ca: [1069, 470] };
  const PAGES = [
    ['/about', 'en'],
    ['/es', 'es'],
    ['/ca', 'ca'],
  ];

  test.each(PAGES)('%s sits between how it works and the details', async (path, lang) => {
    visit(path);
    await title();
    const headings = [...document.querySelectorAll('.landing h2')].map((h) => h.textContent);
    const at = (text) => headings.indexOf(text);
    expect(at(content[lang].control.heading)).toBeGreaterThan(-1);
    expect(at(content[lang].howHeading) + 1).toBe(at(content[lang].control.heading));
    expect(at(content[lang].control.heading) + 1).toBe(at(content[lang].detailHeading));
  });

  test.each(PAGES)('%s lists the letters A to M, each in bold, in %s', async (path, lang) => {
    visit(path);
    await title();
    const items = [...document.querySelectorAll('.landing-control-list li')];
    expect(items.map((li) => li.querySelector('strong').textContent)).toEqual(
      'ABCDEFGHIJKLM'.split('').map((letter) => `${letter}:`)
    );
    items.forEach((li, i) => {
      expect(li.textContent).toBe(
        `${content[lang].control.items[i].letter}: ${content[lang].control.items[i].text}`
      );
    });
  });

  test.each(PAGES)(
    '%s loads the picture of its language lazily, with its size and an alt',
    async (path, lang) => {
      visit(path);
      await title();
      const image = await screen.findByRole('img', { name: content[lang].control.alt });
      expect(image.getAttribute('src')).toMatch(new RegExp(`az-${lang}\\.webp$`));
      expect(image.getAttribute('srcset')).toMatch(new RegExp(`az-${lang}(@|%40)2x\\.webp 2x$`));
      expect(image).toHaveAttribute('loading', 'lazy');
      expect(image).toHaveAttribute('width', String(SIZE[lang][0]));
      expect(image).toHaveAttribute('height', String(SIZE[lang][1]));
    }
  );

  test.each(['es', 'en', 'ca'])(
    'the %s files have the size of their language, and 2x twice',
    (lang) => {
      expect(size(`az-${lang}`)).toEqual(SIZE[lang]);
      const [width, height] = size(`az-${lang}@2x`);
      expect(Math.abs(width - 2 * SIZE[lang][0])).toBeLessThanOrEqual(1);
      expect(Math.abs(height - 2 * SIZE[lang][1])).toBeLessThanOrEqual(1);
    }
  );

  test('the three pictures are as tall as each other, within a pixel', () => {
    const heights = ['es', 'en', 'ca'].map((lang) => size(`az-${lang}`)[1]);
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1);
  });

  test('the picture is drawn at its size and only shrinks when it does not fit', () => {
    const css = readFileSync('src/deployment/pages/landing.css', 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );
    const [rule] = rulesIn(css, '.landing .landing-control-image');
    expect(declared(rule, 'max-width')).toBe('100%');
    expect(declared(rule, 'height')).toBe('auto');
    expect(declared(rule, 'width')).toBeFalsy();
  });

  test.each(['es', 'en', 'ca'])(
    'has a heading, a description and thirteen options in %s',
    (lang) => {
      const { heading, alt, items } = content[lang].control;
      expect(heading.length).toBeGreaterThan(10);
      expect(alt.length).toBeGreaterThan(100);
      expect(items.map((item) => item.letter).join('')).toBe('ABCDEFGHIJKLM');
    }
  );
});
