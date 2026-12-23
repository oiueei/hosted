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
  ['lend', 12, '/library-of-things', '/es/biblioteca-de-cosas', '/ca/biblioteca-de-coses'],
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

  test('the text of a box sits in the vertical middle of it, on the kind pages only', () => {
    const sheet = readFileSync('src/deployment/pages/landing.css', 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );
    const [rule] = rulesIn(sheet, '.landing .kind-cards .landing-card');
    expect(declared(rule, 'justify-content')).toBe('center');
    // The boxes of the front page keep their text at the top, as in Figma.
    for (const body of rulesIn(sheet, '.landing .landing-cards--ways .landing-card'))
      expect(declared(body, 'justify-content')).toBeUndefined();
    expect(sheet).not.toMatch(/landing-cards--ways[^{}]*\{[^}]*justify-content/);
  });

  test('the boxes of the four kinds take one colour, the contribute page its own, from the sheet', () => {
    const sheet = readFileSync('src/deployment/pages/landing.css', 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );
    const colourOf = (selector) =>
      rulesIn(sheet, selector).map((b) => declared(b, '--landing-card-color'));
    expect(colourOf('.landing .kind-cards')).toEqual(['var(--landing-give)']);
    expect(colourOf('.landing .kind-cards--contributing')).toEqual(['var(--landing-other)']);
    // The contribute page's rule comes after the one of every kind, so it wins.
    expect(sheet.indexOf('.kind-cards--contributing')).toBeGreaterThan(
      sheet.indexOf('.landing .kind-cards {')
    );
    for (const kind of ['give', 'lend', 'other', 'orgs'])
      expect(rulesIn(sheet, `.landing .kind-cards--${kind}`)).toEqual([]);
    // The front page's boxes keep theirs.
    expect(colourOf('.landing .landing-cards--ways')).toEqual(['var(--landing-ways)']);
    expect(colourOf('.landing .landing-detail')).toEqual(['var(--landing-detail)']);
    // The variables nobody paints with are gone.
    for (const name of ['orgs', 'contributing', 'demos'])
      expect(sheet).not.toContain(`--landing-${name}`);
  });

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

  // The page for organisations opens with its paragraph under the title, then its cards, and its
  // answers lead somewhere.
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
    expect(page.querySelector('.kind-intro')).toHaveTextContent(content.pages.orgs[lang].intro);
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

  test.each(ADDRESSES)(
    '%s opens with one paragraph under its title, in %s',
    async (path, lang, id) => {
      const page = await visit(path);
      const intros = page.querySelectorAll('.kind-intro');
      const h1 = screen.getByRole('heading', { level: 1 });

      expect(intros).toHaveLength(1);
      expect(intros[0].tagName).toBe('P');
      expect(intros[0].textContent).toBe(content.pages[id][lang].intro);
      expect(h1.nextElementSibling).toBe(intros[0]);
    }
  );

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

// The ten boxes the library of things had, word for word, and the two it gained: the returns, third,
// and the conditions, right after the welcome and instructions PDFs.
describe('the boxes of the library of things', () => {
  const BEFORE = {
    es: [
      'Presta gratis o alquila por un precio, con fianza si quieres y tus condiciones por escrito.',
      'Fechas de recogida y devolución, un recordatorio el día antes y cada préstamo anotado hasta que vuelve.',
      'Tus reglas de préstamo: cuánto puede durar, qué días se recoge y se devuelve, y los días que cerráis.',
      '¿Cierras por vacaciones? Cierra la biblioteca, o pausa una sola cosa.',
      '¿Tienes tres taladros? Añádelos como tres unidades y presta los tres juntos o de uno en uno.',
      'Si pides nombre, dirección, teléfono y documento en los préstamos, se guardan cifrados y se borran tras la devolución.',
      'Un PDF de bienvenida para el grupo y otro de instrucciones en cada cosa, que se envía en cuanto se confirma el préstamo.',
      'Una biblioteca comunitaria, donde cada miembro presta sus cosas, y una página «Donar cosas» para que el barrio le done.',
      'Una red de préstamo: varias entidades prestan desde un mismo estante, cada una con su punto de recogida, su horario y su página.',
      'Quien dinamiza puede descargar un resumen en CSV de cosas, miembros y préstamos de los últimos 90 días, para contar lo que hacéis.',
    ],
    en: [
      'Lend for free or rent for a fee, with a deposit if you like and your conditions in writing.',
      'Pick-up and return dates, a reminder the day before, and every loan logged until it comes back.',
      "Your lending rules: how long a loan can be, which days to collect and return, and the days you're closed.",
      'Closed for the holidays? Close the library, or pause a single item.',
      'Got three drills? Add them as three units and lend all three together or one at a time.',
      'If you ask for name, address, phone and ID on loans, they are stored encrypted and deleted after the return.',
      'A welcome PDF for the group, and an instructions PDF on every item, sent as soon as the loan is confirmed.',
      'A community library, where every member lends their own things, and a ‘Donate things’ page so the neighbourhood can give to it.',
      'A lending network: several organisations lend from one shelf, each with its own pick-up point, hours and page.',
      'Organisers can download a CSV summary of things, members and loans over the last 90 days, to show what you do.',
    ],
    ca: [
      'Presta gratis o lloga per un preu, amb fiança si vols i les teves condicions per escrit.',
      'Dates de recollida i devolució, un recordatori el dia abans i cada préstec anotat fins que torna.',
      'Les teves normes de préstec: quant pot durar, quins dies es recull i es torna, i els dies que tanqueu.',
      'Tanques per vacances? Tanca la biblioteca, o posa en pausa una sola cosa.',
      "Tens tres trepants? Afegeix-los com a tres unitats i presta'ls tots tres junts o d'un en un.",
      "Si als préstecs demanes nom, adreça, telèfon i document, es desen xifrats i s'esborren després de la devolució.",
      "Un PDF de benvinguda per al grup i un altre d'instruccions a cada cosa, que s'envia tan bon punt es confirma el préstec.",
      'Una biblioteca comunitària, on cada membre presta les seves coses, i una pàgina «Donar coses» perquè el barri li faci donacions.',
      "Una xarxa de préstec: diverses entitats presten des d'un mateix prestatge, cadascuna amb el seu punt de recollida, horari i pàgina.",
      'Qui dinamitza pot descarregar un resum en CSV de coses, membres i préstecs dels últims 90 dies, per explicar el que feu.',
    ],
  };
  const NEW = {
    es: {
      returns:
        '¿Se pasó la fecha? Márcalo como devuelto, o mándale un recordatorio con un clic que, si nadie lo tiene pedido, le da unos días más.',
      terms:
        'Tus condiciones de uso, a la vista: las de la biblioteca y las de cada cosa. Si quieres, quien pide prestado acepta las de la biblioteca, y queda anotado.',
    },
    en: {
      returns:
        'Past the return date? Mark it as returned, or send a reminder in one click that, if nobody else has asked for it, gives them a few more days.',
      terms:
        "Your terms of use, in plain sight: the library's and each thing's. If you like, borrowers accept the library's, and it's on record.",
    },
    ca: {
      returns:
        "S'ha passat la data? Marca-ho com a retornat, o envia-li un recordatori amb un clic que, si ningú més ho ha demanat, li dona uns dies més.",
      terms:
        "Les teves condicions d'ús, a la vista: les de la biblioteca i les de cada cosa. Si vols, qui demana en préstec accepta les de la biblioteca, i queda anotat.",
    },
  };

  // The box of the community library and the page to donate, as it is now (it took the place of
  // the old one, the eighth of the ten, and the two boxes before it moved it to the tenth).
  const DONATIONS = {
    es: '¿Te quieren donar cosas? Activa la página «Donar cosas» y explica qué aceptas. O haz una biblioteca comunitaria, donde cada miembro presta las suyas.',
    en: 'Neighbours offering you things? Turn on the ‘Donate things’ page and say what you accept. Or make it a community library, where every member lends their own.',
    ca: 'Et volen donar coses? Activa la pàgina «Donar coses» i explica què acceptes. O fes una biblioteca comunitària, on cada membre presta les seves.',
  };

  test.each(['es', 'en', 'ca'])('%s has the donations box in the place of the old one', (lang) => {
    const cards = content.pages.lend[lang].cards;
    expect(cards[9]).toBe(DONATIONS[lang]);
    expect(BEFORE[lang][7]).toMatch(/omunit|ommunit/);
  });

  test.each(['es', 'en', 'ca'])('%s has twelve boxes', (lang) => {
    expect(content.pages.lend[lang].cards).toHaveLength(12);
  });

  test.each(['es', 'en', 'ca'])('%s has the returns third and the terms after the PDFs', (lang) => {
    const cards = content.pages.lend[lang].cards;
    expect(cards[2]).toBe(NEW[lang].returns);
    expect(cards[8]).toBe(NEW[lang].terms);
    expect(cards[1]).toBe(BEFORE[lang][1]);
    expect(cards[7]).toBe(BEFORE[lang][6]);
  });

  test.each(['es', 'en', 'ca'])(
    '%s keeps the nine old boxes that did not change, as they were',
    (lang) => {
      const cards = content.pages.lend[lang].cards.filter(
        (card) => card !== NEW[lang].returns && card !== NEW[lang].terms && card !== DONATIONS[lang]
      );
      expect(cards).toEqual(BEFORE[lang].filter((_, i) => i !== 7));
      expect(cards).toHaveLength(9);
    }
  );
});

// The nine boxes the page to give away or sell had, word for word, and the fourth, which now asks
// whether to add everything oneself or let every member do it.
describe('the boxes of the page to give away or sell', () => {
  const BEFORE = {
    es: [
      'Gratis o con precio, cosa a cosa. Tú decides.',
      'Pensado para gente que se conoce: sin envíos y sin comisiones.',
      'Un toque para pedir. Tú dices sí o no y, si no respondes, la solicitud caduca sola.',
      'Un rastrillo comunitario, donde cada miembro sube sus cosas.',
      'Fotos, etiquetas, estado y dónde recogerlo. ¿Tienes un montón? Súbelo todo de golpe con un CSV o un ZIP de fotos.',
      '¿Prefieres que no haya dinero de por medio? Prueba un trueque.',
      '¿Mudanza, trastero lleno o mercadillo de la AFA? Monta tu grupo en diez minutos.',
      'Compártelo por el enlace, por WhatsApp, por email o con un código QR.',
      'Privado, solo para quien invites, o público para quien tenga el enlace.',
    ],
    en: [
      'Free or for a price, item by item. Up to you.',
      'Made for people who know each other: no posting, no fees.',
      "One tap to ask. You say yes or no, and if you don't reply, the request expires on its own.",
      'A community stall, where every member adds their own things.',
      'Photos, tags, condition and where to collect it. Got loads? Add them all at once from a CSV or a ZIP of photos.',
      'Rather keep money out of it? Try a swap.',
      'Moving house, a full storage room or the school fair? Set up your group in ten minutes.',
      'Share it by link, on WhatsApp, by email or with a QR code.',
      'Private, just for the people you invite, or public for anyone with the link.',
    ],
    ca: [
      'Gratis o amb preu, cosa per cosa. Tu decideixes.',
      'Pensat per a gent que es coneix: sense enviaments ni comissions.',
      'Un toc per demanar. Tu dius que sí o que no i, si no respons, la sol·licitud caduca sola.',
      'Una paradeta comunitària, on cada membre puja les seves coses.',
      'Fotos, etiquetes, estat i on recollir-ho. En tens un munt? Puja-ho tot de cop amb un CSV o un ZIP de fotos.',
      'Prefereixes que no hi hagi diners pel mig? Prova un bescanvi.',
      "Mudança, traster ple o mercat de l'AFA? Munta el teu grup en deu minuts.",
      "Comparteix-lo per l'enllaç, per WhatsApp, per correu o amb un codi QR.",
      "Privat, només per a qui convidis, o públic per a qui tingui l'enllaç.",
    ],
  };
  const CHOICE = {
    es: '¿Lo subes todo tú, o dejas que cada miembro suba sus cosas? Un rastrillo tuyo o uno comunitario: tú eliges.',
    en: 'Will you add everything yourself, or let every member add their own things? Your own stall or a community one: your call.',
    ca: 'Ho puges tot tu, o deixes que cada membre pugi les seves coses? Una paradeta teva o una de comunitària: tu tries.',
  };

  test.each(['es', 'en', 'ca'])('%s has nine boxes, the fourth being the choice', (lang) => {
    const cards = content.pages.give[lang].cards;
    expect(cards).toHaveLength(9);
    expect(cards[3]).toBe(CHOICE[lang]);
  });

  test.each(['es', 'en', 'ca'])('%s keeps the other eight as they were', (lang) => {
    const cards = content.pages.give[lang].cards.filter((_, i) => i !== 3);
    expect(cards).toEqual(BEFORE[lang].filter((_, i) => i !== 3));
    expect(BEFORE[lang][3]).toMatch(/omunit|ommunit/);
  });
});

// The title of the page of the four verbs no longer lists them, as the heading under it does.
describe('the title of the page to book, order, share or swap', () => {
  const TITLES = [
    [
      '/book-order-share-swap',
      'en',
      'Every group shares in its own way: OIUEEI has a model that fits yours.',
    ],
    [
      '/es/reservar-encargar-compartir',
      'es',
      'Cada grupo comparte a su manera: OIUEEI tiene un modelo para el tuyo.',
    ],
    [
      '/ca/reservar-encarregar-compartir',
      'ca',
      'Cada grup comparteix a la seva manera: OIUEEI té un model per al teu.',
    ],
  ];

  test.each(TITLES)('%s says that every group has a model, in %s', async (path, lang, h1) => {
    await visit(path);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(h1);
    expect(h1).toBe(content.pages.other[lang].h1);
    expect(
      screen.getByRole('heading', { level: 2, name: content.pages.other[lang].h2 })
    ).toBeVisible();
  });
});

// The nine boxes the page to book, order, share or swap had, word for word, and the fourth, which
// now says who uses a shared thing and what is booked, and that whoever runs the group knows.
describe('the boxes of the page to book, order, share or swap', () => {
  const BEFORE = {
    es: [
      'Reserva salas y máquinas por días o por horas, con el horario del espacio, y el de cada máquina si tiene el suyo.',
      'Si el hueco está libre, la reserva se confirma sola, y puede aparecer en el Google Calendar de quien dinamiza.',
      'Cosas en común, como la furgoneta o el dron: si dos reservas chocan, pide que te la cedan, y quien la tiene decide.',
      'Mira cuánto se usa de verdad cada cosa en común.',
      '¿Un obrador o una cooperativa de consumo? Acepta encargos con fecha, cantidad, antelación mínima y un máximo por encargo.',
      'Trueques: cada cual sube sus cosas y las ofertas van y vienen hasta que alguien dice que sí. Entonces las cosas cambian de manos solas.',
      'Escribe a todos los miembros a la vez, y añade tus palabras y personaliza la página de reserva y los correos.',
      'Una página para tu entidad y un perfil para cada persona. Llevadlo en equipo, o dejad que cada miembro añada cosas.',
      'Exporta tus estadísticas y todos tus datos cuando quieras.',
    ],
    en: [
      "Book rooms and machines by the day or by the hour, with the space's opening hours, and each machine's own if it has them.",
      "If the slot's free, the booking confirms itself, and it can land in the organisers' Google Calendar.",
      'Shared things, like the van or the drone: if two bookings clash, ask for a handover, and whoever has it decides.',
      'See how much each shared thing actually gets used.',
      'A bakery or a food co-op? Take orders with a date, a quantity, a minimum notice and a cap per order.',
      'Swaps: everyone puts their things in and offers go back and forth until someone says yes. Then the things change hands on their own.',
      'Message all your members at once, and add your own words and personalise the booking page and the emails.',
      'A page for your organisation and a profile for each person. Run it as a team, or let every member add things.',
      'Export your stats and all your data whenever you like.',
    ],
    ca: [
      "Reserva sales i màquines per dies o per hores, amb l'horari de l'espai, i el de cada màquina si en té un de propi.",
      'Si el forat és lliure, la reserva es confirma sola, i pot aparèixer al Google Calendar de qui dinamitza.',
      'Coses en comú, com la furgoneta o el dron: si dues reserves xoquen, demana que te la cedeixin, i qui la té decideix.',
      'Mira quant es fa servir de veritat cada cosa en comú.',
      'Un obrador o una cooperativa de consum? Accepta encàrrecs amb data, quantitat, antelació mínima i un màxim per encàrrec.',
      'Bescanvis: cadascú puja les seves coses i les ofertes van i venen fins que algú diu que sí. Llavors les coses canvien de mans soles.',
      'Escriu a tots els membres alhora, i afegeix les teves paraules i personalitza la pàgina de reserva i els correus.',
      'Una pàgina per a la teva entitat i un perfil per a cada persona. Porteu-ho en equip, o deixeu que cada membre hi afegeixi coses.',
      'Exporta les teves estadístiques i totes les teves dades quan vulguis.',
    ],
  };
  const STATS = {
    es: 'Mira cuánto se usa de verdad cada cosa en común, quién la usa y qué hay reservado: si dinamizas, siempre sabes qué pasa en tu grupo.',
    en: "See how much each shared thing actually gets used, who uses it and what's booked: if you run the group, you always know what's going on in it.",
    ca: 'Mira quant es fa servir de veritat cada cosa en comú, qui la fa servir i què hi ha reservat: si dinamitzes, sempre saps què passa al teu grup.',
  };

  test.each(['es', 'en', 'ca'])('%s has nine boxes, the fourth being the statistics', (lang) => {
    const cards = content.pages.other[lang].cards;
    expect(cards).toHaveLength(9);
    expect(cards[3]).toBe(STATS[lang]);
  });

  test.each(['es', 'en', 'ca'])('%s keeps the other eight as they were', (lang) => {
    const cards = content.pages.other[lang].cards.filter((_, i) => i !== 3);
    expect(cards).toEqual(BEFORE[lang].filter((_, i) => i !== 3));
  });
});
