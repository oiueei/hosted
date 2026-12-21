import { readFileSync } from 'node:fs';
import { render, screen, waitFor, within } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import i18n from 'i18next';
import { vi, describe, test, expect, beforeEach } from 'vitest';

import './testI18n';
import App from '../App';
import front from './content/landing.json';
import content from './content/landings.json';
import { deploymentRoutes } from './index';
import { declared, rulesIn } from '../test/cssRules';

expect.extend(toHaveNoViolations);
window.scrollTo = vi.fn();

// The addresses are written out: they are the decision, and the search results hold them.
const LANDINGS = [
  ['give', 9, '/give-away-or-sell', '/es/regalar-o-vender', '/ca/regalar-o-vendre'],
  ['lend', 10, '/library-of-things', '/es/biblioteca-de-cosas', '/ca/biblioteca-de-coses'],
  [
    'other',
    9,
    '/book-order-share-swap',
    '/es/reservar-encargar-compartir',
    '/ca/reservar-encarregar-compartir',
  ],
  ['orgs', 9, '/for-organisations', '/es/para-entidades', '/ca/per-a-entitats'],
];

// How many questions each page asks, and the title over them: a page that does not ask three
// names its own.
const QUESTIONS = {
  give: { count: 3 },
  lend: {
    count: 4,
    en: 'Frequently asked questions',
    es: 'Preguntas frecuentes',
    ca: 'Preguntes freqüents',
  },
  other: {
    count: 4,
    en: 'Frequently asked questions',
    es: 'Preguntas frecuentes',
    ca: 'Preguntes freqüents',
  },
};

QUESTIONS.orgs = {
  count: 6,
  en: 'What organisations usually ask',
  es: 'Lo que suele preguntar una entidad',
  ca: 'El que sol preguntar una entitat',
};

const ADDRESSES = LANDINGS.flatMap(([id, cards, en, es, ca]) => [
  [en, 'en', id, cards],
  [es, 'es', id, cards],
  [ca, 'ca', id, cards],
]);

beforeEach(async () => {
  localStorage.clear();
  await i18n.changeLanguage('en');
  globalThis.fetch = vi.fn(() =>
    Promise.resolve({ ok: false, status: 401, json: () => Promise.resolve({}) })
  );
});

const visit = async (path) => {
  window.history.pushState({}, '', path);
  render(<App />);
  await screen.findByRole('heading', { level: 1 });
  return document.querySelector('.landing');
};

describe('the landing of each kind of group', () => {
  test('every address in the content has its route, and no other landing is written', () => {
    const written = Object.values(content.pages).flatMap((page) => Object.values(page.paths));
    expect(written).toEqual(ADDRESSES.map(([path]) => path));
    const routes = deploymentRoutes.map((route) => route.path);
    for (const path of written) expect(routes).toContain(path);
  });

  test.each(ADDRESSES)(
    '%s is in %s, with its title, cards and questions',
    async (path, lang, id, cards) => {
      const page = await visit(path);
      const copy = content.pages[id][lang];

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(copy.h1);
      await waitFor(() => expect(document.title).toBe(copy.title));
      await waitFor(() => expect(i18n.language).toBe(lang));
      expect(page).toHaveAttribute('lang', lang);
      expect(screen.getByText(front[lang].beta)).toBeInTheDocument();

      const tiles = page.querySelectorAll('.kind-cards li');
      expect([...tiles].map((tile) => tile.textContent)).toEqual(copy.cards);
      expect(tiles).toHaveLength(cards);

      const common = page.querySelectorAll('.kind-common li');
      expect([...common].map((item) => item.textContent)).toEqual(content.common[lang].items);
      expect(common).toHaveLength(16);

      const questions = [...page.querySelectorAll('details')];
      expect(questions.map((d) => d.open)).toEqual(
        Array.from({ length: QUESTIONS[id].count }, (_, i) => i === 0)
      );
      expect(
        screen.getByRole('heading', {
          level: 2,
          name: QUESTIONS[id][lang] ?? front[lang].questionsHeading,
        })
      ).toBeInTheDocument();
      for (const question of questions)
        expect(question.querySelector('p').textContent).not.toBe('');
      expect(within(page).getByRole('link', { name: front[lang].more.faq })).toHaveAttribute(
        'href',
        lang === 'en' ? '/faq' : `/${lang}/faq`
      );
    }
  );

  test.each(ADDRESSES)(
    '%s: only its first h2 is the red lead heading, in %s',
    async (path, lang, id) => {
      const page = await visit(path);
      const [first, ...rest] = page.querySelectorAll('h2');

      expect(first).toHaveClass('landing-lead');
      expect(first).toHaveTextContent(content.pages[id][lang].h2);
      expect(page.querySelectorAll('h2.landing-lead')).toHaveLength(1);
      expect(rest.length).toBeGreaterThan(0);
    }
  );

  test('the lead heading is painted in the red of the rotating phrase', () => {
    const sheet = readFileSync('src/deployment/pages/landing.css', 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );
    const [rule] = rulesIn(sheet, '.landing .landing-lead');
    expect(declared(rule, 'color')).toBe('var(--landing-tiili)');
    expect(rulesIn(sheet, '.landing .landing-rotator').map((b) => declared(b, 'color'))).toContain(
      'var(--landing-tiili)'
    );
  });

  test.each(LANDINGS)(
    'the cards of the %s landing are coloured by their own block',
    async (id, cards, en) => {
      const page = await visit(en);
      const list = page.querySelector('.kind-cards');
      expect(list).toHaveClass(`kind-cards--${id}`);
      expect(list.children).toHaveLength(cards);
    }
  );

  test.each(ADDRESSES)('%s opens the three doors in %s', async (path, lang) => {
    const page = await visit(path);
    const doors = within(page.querySelector('.landing-top-buttons'));
    const { buttons } = front[lang];

    for (const [name, href] of [
      [buttons.login, '/login'],
      [buttons.examples, lang === 'en' ? '/demos' : `/${lang}/demos`],
      [buttons.try, lang === 'en' ? '/popin' : `/${lang}/popin`],
    ]) {
      expect(doors.getByRole('link', { name })).toHaveAttribute('href', href);
    }
  });

  // The one page with a paragraph under its title, and answers that lead somewhere.
  test.each([
    ['/for-organisations', 'en', 'Read the privacy notice', 'Look at the examples', '/demos'],
    ['/es/para-entidades', 'es', 'Leer el aviso de privacidad', 'Mira los ejemplos', '/es/demos'],
    ['/ca/per-a-entitats', 'ca', 'Llegir l’avís de privacitat', 'Mira els exemples', '/ca/demos'],
  ])('%s opens with who it is for, and links from its answers', async (...row) => {
    const [path, lang, privacy, examples, demos] = row;
    const page = await visit(path);

    const [who, forWhom] = content.pages.orgs[lang].cards;
    const tiles = [...page.querySelectorAll('.kind-cards li')].map((tile) => tile.textContent);
    expect(tiles.slice(0, 2)).toEqual([who, forWhom]);
    expect(page.querySelector('.kind-intro')).toBeNull();
    const answers = within(page.querySelector('.landing-faq'));
    expect(
      answers.getByRole('link', { name: new RegExp(privacy.replace('’', "'")) })
    ).toHaveAttribute('href', '/legal');
    expect(answers.getByRole('link', { name: new RegExp(examples) })).toHaveAttribute(
      'href',
      demos
    );
  });

  test.each([
    [
      '/for-organisations',
      'en',
      "There are more answers in the FAQ. Still unsure? Write to us and we'll answer.",
    ],
    [
      '/es/para-entidades',
      'es',
      'Hay más respuestas en las preguntas frecuentes. ¿Todavía con dudas? Escribidnos y os respondemos.',
    ],
    [
      '/ca/per-a-entitats',
      'ca',
      'Hi ha més respostes a les preguntes freqüents. Encara teniu dubtes? Escriviu-nos i us responem.',
    ],
  ])('%s closes with its own line, with the same two links', async (path, lang, line) => {
    const page = await visit(path);
    const paragraph = [...page.querySelectorAll('.landing-prose')].at(-1);

    expect(paragraph).toHaveTextContent(line);
    const links = within(paragraph).getAllByRole('link');
    expect(links.map((a) => a.textContent.replace(/ ?\(.*\)$/, ''))).toEqual([
      content.pages.orgs[lang].more.faq,
      content.pages.orgs[lang].more.write,
    ]);
    expect(links[0]).toHaveAttribute('href', lang === 'en' ? '/faq' : `/${lang}/faq`);
  });

  test("the other kinds of group close with the front page's line", async () => {
    const page = await visit('/library-of-things');
    const paragraph = [...page.querySelectorAll('.landing-prose')].at(-1);

    expect(paragraph).toHaveTextContent(front.en.more.before);
  });

  test('the other kinds of group have no paragraph under their title', async () => {
    const page = await visit('/library-of-things');

    expect(page.querySelector('.kind-title p')).toBeNull();
  });

  // An answer is the same words here as in /faq, where `**` is bold; here it is a plain paragraph.
  test('an answer written with bold shows no asterisks on the landing', async () => {
    const page = await visit('/es/biblioteca-de-cosas');
    const answers = page.querySelector('.landing-faq').textContent;

    expect(answers).toContain('Es como una biblioteca, pero en vez de libros se prestan cosas:');
    expect(answers).not.toContain('**');
  });

  // As on the front page at `/`: the address with no language in it follows the reader's.
  test('the English address follows the language already in use', async () => {
    await i18n.changeLanguage('ca');
    const page = await visit('/give-away-or-sell');

    expect(page).toHaveAttribute('lang', 'ca');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(content.pages.give.ca.h1);
  });

  test('what it costs is said with the words of the front page', async () => {
    const page = await visit('/es/regalar-o-vender');
    const [first] = page.querySelectorAll('details');

    expect(first.querySelector('h3').textContent).toBe(front.es.questions[0].q);
    expect(first).toHaveTextContent(front.es.questions[0].a);
    expect(within(first).getByRole('link', { name: /Leer las condiciones/ })).toHaveAttribute(
      'href',
      '/legal'
    );
  });

  test.each(LANDINGS)('%s has no accessibility violation that axe can see', async (...row) => {
    await visit(row[2]);
    expect(await axe(document.body)).toHaveNoViolations();
  });

  test('says the same things in the three languages', () => {
    const shape = (value) => {
      if (Array.isArray(value)) return value.map(shape);
      if (value && typeof value === 'object')
        return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]));
      expect(value.trim()).not.toBe('');
      return 'text';
    };

    expect(shape(content.common.es)).toEqual(shape(content.common.en));
    expect(shape(content.common.ca)).toEqual(shape(content.common.en));
    for (const page of Object.values(content.pages)) {
      expect(shape(page.es)).toEqual(shape(page.en));
      expect(shape(page.ca)).toEqual(shape(page.en));
    }
  });
});

// Each of these once promised something the app does not do: a library has no horizon nor a
// cap per person (they are a shed's), and only whoever runs a group downloads its calendar
// or connects a Google Calendar.
describe('what the landings promise is what the app does', () => {
  const all = (lang) =>
    JSON.stringify([content.common[lang], Object.values(content.pages).map((page) => page[lang])]);

  const SAID = {
    en: [
      'how long a loan can be, which days to collect and return, and the days you’re closed.',
      'Organisers can download every date to their own calendar.',
      'it can land in the organisers’ Google Calendar.',
      'it can show up in the organisers’ Google Calendar.',
    ],
    es: [
      'cuánto puede durar, qué días se recoge y se devuelve, y los días que cerráis.',
      'Quien dinamiza puede descargar todas las fechas a su propio calendario.',
      'puede aparecer en el Google Calendar de quien dinamiza.',
      'y un máximo por encargo.',
      'invita a tus amigos o vecinos con un enlace o por correo.',
    ],
    ca: [
      'quant pot durar, quins dies es recull i es torna, i els dies que tanqueu.',
      'Qui dinamitza pot descarregar totes les dates al seu propi calendari.',
      'pot aparèixer al Google Calendar de qui dinamitza.',
      'i un màxim per encàrrec.',
      'Presta-ho o lloga-ho, i sabràs sempre on és',
    ],
  };
  const NEVER = {
    en: [/how far ahead/i, /how many at once/i, /to your own calendar/i, /go (straight )?into/i],
    es: [/antelación, cuántos/i, /a tu propio calendario/i, /máximo por pedido/i],
    // Lending is "prestar" in the app and in what a search reads; "deixar que" (let) and "deixar una nota" stay.
    ca: [
      /amb quanta antelació, quants/i,
      /al teu calendari/i,
      /per comanda/i,
      /\bdeix(a|es|o|en|ar)\b(?! que| una nota)/i,
    ],
  };

  test.each(['en', 'es', 'ca'])('in %s', (lang) => {
    const text = all(lang).replaceAll("'", '’');
    for (const sentence of SAID[lang]) expect(text).toContain(sentence);
    for (const claim of NEVER[lang]) expect(text).not.toMatch(claim);
  });
});

// In a lending network the settings are the founder's alone and each organisation runs its own
// things, so "full control" is not said of the team without that.
describe('who can run a group, said to an organisation', () => {
  const NETWORK = {
    es: /en una red de préstamo, cada entidad gestiona lo suyo y los ajustes los cambia quien la fundó/,
    ca: /en una xarxa de préstec, cada entitat gestiona el seu i els ajustos els canvia qui la va fundar/,
    en: /in a lending network, each organisation runs its own and only whoever founded it changes the settings/,
  };

  test.each(['es', 'ca', 'en'])('%s says what a network changes', (lang) => {
    const { a } = content.pages.orgs[lang].questions.find((question) => question.id === 'equipo');

    expect(a).toMatch(NETWORK[lang]);
  });
});

// A room or a machine refuses a clash; only a shared thing asks its holder to give the stretch up.
describe('the card about internal resources', () => {
  const ONLY_SHARED = {
    es: /cosas en común, como una furgoneta o un dron, en las que, si dos reservas chocan/,
    ca: /coses en comú, com una furgoneta o un dron, en què, si dues reserves xoquen/,
    en: /shared things such as a van or a drone, where, if two bookings clash/,
  };

  test.each(['es', 'ca', 'en'])('%s attaches the clash to the shared things', (lang) => {
    expect(content.pages.orgs[lang].cards[4]).toMatch(ONLY_SHARED[lang]);
  });
});
