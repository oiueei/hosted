import { readFileSync } from 'node:fs';
import { act, render, screen, waitFor } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest';
import i18n from 'i18next';

import './testI18n';
import { settle, switchLanguage, press, pageArrives } from '../test/settle';
import App from '../App';
import { rulesIn } from '../test/cssRules';
import { loadFaqEntries } from './faq';
import faqEs from './content/faq/es.json';
import faqCa from './content/faq/ca.json';
import faqEn from './content/faq/en.json';
import landings from './content/landings.json';
import doors from './content/doors.json';
import demos from './content/demos.json';
import { deploymentI18n } from './i18n';
import front from './content/landing.json';
import { deploymentRoutes } from './index';

/**
 * The help page, and the promises its shape exists to keep.
 *
 * A question without its own anchor cannot be pasted into a chat; a placeholder
 * that ships reads as a fact to whoever finds it; an answer added to one
 * language and forgotten in the other two leaves readers of those languages
 * with a page that is quietly missing something. All three fail silently, which
 * is why they are pinned here rather than left to a proofread.
 */

expect.extend(toHaveNoViolations);

const LANGUAGES = [
  ['es', faqEs],
  ['ca', faqCa],
  ['en', faqEn],
];

// The question about getting in touch — who tells whom, and by what route — pinned letter by
// letter: its answer says what OIUEEI does and does not do between a requester and whoever
// runs the thing, so a rephrasing is a change to that, not a copy edit.
const CONTACTO = {
  es: {
    q: '¿Cómo se ponen en contacto quien pide una cosa y quien la gestiona?',
    a: 'Por correo, y en un solo sentido. Cuando pides una cosa, a quien la gestiona le llegan con la solicitud tu nombre y tu email —el que usas para entrar en OIUEEI—, para que pueda escribirte y quedar; también lo ve en «Solicitudes para mí». Si el grupo lo pide, al reservar puedes dejar además un teléfono (es opcional), y una biblioteca puede pedirte para prestarte algo tu nombre completo, tu dirección, un teléfono y un documento de identificación. Se guardan cifrados, solo los ve quien gestiona esa reserva o te presta la cosa, y se borran: el teléfono, el día después de la reserva; los datos del préstamo, al devolverla o, como mucho, 90 días después de la fecha de devolución; de esos responde la biblioteca. Su email no se te muestra: lo tendrás cuando te escriba. OIUEEI no tiene chat, y el pago o la entrega los acordáis vosotros.',
  },
  ca: {
    q: 'Com es posen en contacte qui demana una cosa i qui la gestiona?',
    a: "Per correu, i en un sol sentit. Quan demanes una cosa, a qui la gestiona li arriben amb la sol·licitud el teu nom i el teu email —el que fas servir per entrar a OIUEEI—, perquè et pugui escriure i quedar; també el veu a «Sol·licituds per a mi». Si el grup ho demana, en reservar pots deixar també un telèfon (és opcional), i una biblioteca et pot demanar per prestar-te alguna cosa el teu nom complet, la teva adreça, un telèfon i un document d'identificació. Es guarden xifrats, només els veu qui gestiona aquesta reserva o et presta la cosa, i s'esborren: el telèfon, l'endemà de la reserva; les dades del préstec, en tornar-la o, com a molt, 90 dies després de la data de devolució; d'aquestes en respon la biblioteca. El seu email no se't mostra: el tindràs quan t'escrigui. OIUEEI no té xat, i el pagament o el lliurament els acordeu vosaltres.",
  },
  en: {
    q: 'How do the person asking for a thing and the person who runs it get in touch?',
    a: "By email, and one way only. When you ask for a thing, whoever runs it gets your name and your email — the one you sign in to OIUEEI with — along with the request, so they can write to you and arrange things; they also see it under “Requests to me”. If the group asks, when you book you can also leave a phone number (it's optional), and a library may ask you, to lend you something, for your full name, your address, a phone number and an identity document. They are stored encrypted, only whoever manages that booking or lends you the thing sees them, and they are deleted: the phone, the day after the booking; the loan details, when you return it or, at the latest, 90 days after the return date; the library answers for those. Their email isn't shown to you: you'll have it when they write. OIUEEI has no chat, and payment or hand-over is up to the two of you.",
  },
};

// What `reservas` says about who answers a request, now and what it used to say: in a COMMUNITY
// the one who accepts or declines is whoever runs the thing, not whoever runs the collection.
const RESERVAS = {
  es: { now: 'quien gestiona la cosa acepta o rechaza', gone: 'la colección' },
  ca: { now: 'qui gestiona la cosa accepta o rebutja', gone: 'la col·lecció' },
  en: { now: 'whoever runs the thing accepts or declines', gone: 'the collection' },
};

window.scrollTo = vi.fn();
globalThis.fetch = vi.fn(() =>
  Promise.resolve({ ok: false, status: 400, json: () => Promise.resolve({}) })
);

beforeEach(async () => {
  localStorage.clear();
  vi.clearAllMocks();
  // A page at /es or /ca keeps the app in its language while it is mounted, so what an earlier
  // test left is put back here, once nothing is mounted.
  await i18n.changeLanguage('en');
});

afterEach(async () => {
  await switchLanguage(i18n, 'en');
});

describe('the help page has the skeleton of the front page', () => {
  test.each([
    ['/faq', 'en'],
    ['/es/faq', 'es'],
    ['/ca/faq', 'ca'],
  ])(
    '%s opens with the beta notice and the three doors, and closes with the news',
    async (path, lang) => {
      window.history.pushState({}, '', path);
      render(<App />);
      const entries = { en: faqEn, es: faqEs, ca: faqCa }[lang];

      await screen.findByRole('heading', { name: entries[0].q, level: 2 });
      await settle(globalThis.fetch);

      // The address says the language and the app follows it: let that finish before the test does.
      await waitFor(() => expect(i18n.language).toBe(lang));

      const page = document.querySelector('.landing');
      expect(page).toHaveAttribute('lang', lang);
      expect(page.querySelector('.landing-beta')).toHaveTextContent(front[lang].beta);
      const doors = page.querySelector('.landing-top-buttons');
      expect(doors.querySelectorAll('a')).toHaveLength(3);
      expect(page.querySelector('.landing-hero h1')).toBeInTheDocument();
      // Its own header, with the way back to the login, is gone: the doors are the front page's.
      expect(page.querySelector('.back-link')).toBeNull();
      expect(page.querySelector('.landing-content').lastElementChild).toHaveClass('landing-news');
    }
  );
});

describe('the app serves the help page', () => {
  test('/faq answers with the questions and not with the 404 page', async () => {
    window.history.pushState({}, '', '/faq');
    render(<App />);

    expect(await screen.findByRole('heading', { name: faqEn[0].q, level: 2 })).toBeInTheDocument();
    await settle(globalThis.fetch);
    await waitFor(() => expect(document.title).toMatch(/frequently asked questions/i));
  });

  test('a Catalan reader gets the Catalan answers, not the English ones', async () => {
    await switchLanguage(i18n, 'ca');
    window.history.pushState({}, '', '/faq');
    render(<App />);

    expect(await screen.findByRole('heading', { name: faqCa[0].q, level: 2 })).toBeInTheDocument();
    await settle(globalThis.fetch);
    expect(screen.queryByRole('heading', { name: faqEn[0].q, level: 2 })).toBeNull();
  });

  test('every question is an anchor somebody can link to', async () => {
    window.history.pushState({}, '', '/faq');
    render(<App />);

    await screen.findByRole('heading', { name: faqEn[0].q, level: 2 });
    await settle(globalThis.fetch);

    for (const entry of faqEn) {
      const row = document.getElementById(entry.id);
      expect(row, `no anchor for "${entry.id}"`).not.toBeNull();
      expect(row.tagName).toBe('DETAILS');
      expect(row.querySelector('summary h2').textContent).toBe(entry.q);
    }
  });

  const openRows = () => Array.from(document.querySelectorAll('details[open]')).map((d) => d.id);

  test('with no question named, the first one is open', async () => {
    window.history.pushState({}, '', '/faq');
    render(<App />);

    await screen.findByRole('heading', { name: faqEn[0].q, level: 2 });
    await settle(globalThis.fetch);

    expect(openRows()).toEqual([faqEn[0].id]);
  });

  test('a question named in the address is the one that opens, and the page goes to it', async () => {
    const scrolled = [];
    Element.prototype.scrollIntoView = function scrollIntoView() {
      scrolled.push(this.id);
    };
    window.history.pushState({}, '', '/faq#precio');
    render(<App />);

    await screen.findByRole('heading', { name: faqEn[0].q, level: 2 });
    await settle(globalThis.fetch);

    await waitFor(() => expect(scrolled).toEqual(['precio']));
    expect(openRows()).toEqual(['precio']);
    delete Element.prototype.scrollIntoView;
  });

  test('every answer is in the page with every row closed, where a search finds it', async () => {
    window.history.pushState({}, '', '/faq');
    render(<App />);

    await screen.findByRole('heading', { name: faqEn[0].q, level: 2 });
    await settle(globalThis.fetch);
    document.querySelector('details[open] summary').click();

    expect(openRows()).toEqual([]);
    for (const entry of faqEn) {
      const answer = document.querySelector(`#${entry.id} .faq-answer`);
      const words = entry.a.replace(/[*_`#[\]]/g, '').slice(0, 30);
      expect(answer.textContent, entry.id).toContain(words);
    }
  });

  // jsdom does no layout, so what is pinned is what the sheet declares.
  test('its rows use the whole width of the content column', () => {
    const sheet = readFileSync('src/deployment/pages/faq.css', 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );

    expect(rulesIn(sheet, '.faq-list .faq-answer').length).toBeGreaterThan(0);
    // Nothing caps the text, or centres it in a narrower column.
    expect(sheet).not.toMatch(/max-width|justify-content:\s*center|margin[^;]*auto|@media/);
    expect(sheet).not.toMatch(/flex:\s*[^;]*px|[^-]width:/);
  });

  test("the link that ends an answer sits on the answer's own line", async () => {
    window.history.pushState({}, '', '/faq');
    render(<App />);
    await screen.findByRole('heading', { name: faqEn[0].q, level: 2 });
    await settle(globalThis.fetch);

    const sheet = readFileSync('src/deployment/pages/faq.css', 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );
    const links = document.querySelectorAll('.faq-answer-link');
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.previousElementSibling.classList.contains('markdown-text')).toBe(true);
    }
    expect(rulesIn(sheet, '.faq-list .faq-answer-link').join('')).toMatch(/display:\s*inline/);
    expect(sheet).toMatch(/\.markdown-text:has\(\+ \.faq-answer-link\)/);
  });

  test('its styles stay on the page: every rule hangs from the list', () => {
    const sheet = readFileSync('src/deployment/pages/faq.css', 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/@media[^{]*\{/g, '');
    const selectors = [...sheet.matchAll(/([^{}]+)\{/g)].flatMap(([, list]) => list.split(','));

    expect(selectors.length).toBeGreaterThan(5);
    for (const selector of selectors) expect(selector.trim()).toMatch(/^\.faq-list/);
  });

  test('a destination inside the app stays inside the app', async () => {
    window.history.pushState({}, '', '/faq');
    render(<App />);

    await screen.findByRole('heading', { name: faqEn[0].q, level: 2 });
    await settle(globalThis.fetch);

    // `MarkdownText` opens every anchor it renders in a new tab, which is why
    // these live in their own field. If one ever migrates into the Markdown,
    // this is what notices: /legal would start opening in a second window.
    const internal = faqEn.filter((entry) => entry.link);
    expect(internal.length).toBeGreaterThan(0);
    for (const { link } of internal) {
      const anchor = document.querySelector(`a[href="${link.to}"]`);
      expect(anchor, `no in-app link to ${link.to}`).not.toBeNull();
      expect(anchor.getAttribute('target')).toBeNull();
    }
  });

  test('the page has no accessibility violations', async () => {
    window.history.pushState({}, '', '/faq');
    const { container } = render(<App />);

    await screen.findByRole('heading', { name: faqEn[0].q, level: 2 });
    await settle(globalThis.fetch);

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('the three languages stay one page', () => {
  test('same questions, same order, same anchors', () => {
    const ids = faqEs.map((entry) => entry.id);
    for (const [lang, entries] of LANGUAGES) {
      expect(
        entries.map((entry) => entry.id),
        `${lang} drifted from es`
      ).toEqual(ids);
    }
  });

  test('a question that links somewhere links there in every language', () => {
    // A landing has one address per language, and each answer links to its own.
    const inLanguage = (to, lang) => {
      const landing = Object.values(landings.pages).find((page) => page.paths.es === to);
      return landing ? landing.paths[lang] : to;
    };

    for (const [index, entry] of faqEs.entries()) {
      for (const [lang, entries] of LANGUAGES) {
        expect(entries[index].link?.to, `${lang}/${entry.id} disagrees on the destination`).toBe(
          inLanguage(entry.link?.to, lang)
        );
      }
    }
  });

  test('every answer is written, in every language', () => {
    for (const [lang, entries] of LANGUAGES) {
      for (const entry of entries) {
        expect(`${entry.q} ${entry.a}`, `${lang}/${entry.id}`).not.toMatch(/\{\{|TODO|TBD|XXX/);
        expect(entry.q.length, `${lang}/${entry.id} has no question`).toBeGreaterThan(0);
        expect(entry.a.length, `${lang}/${entry.id} has no answer`).toBeGreaterThan(0);
      }
    }
  });

  test('the ids are unique, because they are public URLs', () => {
    const ids = faqEs.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('each language loads its own answers, and an unknown one falls back', async () => {
    for (const [lang, entries] of LANGUAGES) {
      await expect(loadFaqEntries(lang)).resolves.toBe(entries);
    }
    await expect(loadFaqEntries('pt')).resolves.toBe(faqEn);
  });
});

describe('the question about getting in touch', () => {
  test.each(LANGUAGES)(
    '%s: it comes right after "avisos", word for word, with no link',
    (lang, entries) => {
      // "avisos" sits between "reservas" and this one.
      const index = entries.findIndex((entry) => entry.id === 'avisos');
      const entry = entries[index + 1];

      expect(entry.id).toBe('contacto');
      expect(entry.q).toBe(CONTACTO[lang].q);
      expect(entry.a).toBe(CONTACTO[lang].a);
      expect(entry.link).toBeUndefined();
    }
  );

  test.each(LANGUAGES)(
    '%s: "reservas" says whoever runs the thing, not the collection',
    (lang, entries) => {
      const { a } = entries.find((entry) => entry.id === 'reservas');

      expect(a).toContain(RESERVAS[lang].now);
      expect(a).not.toContain(RESERVAS[lang].gone);
    }
  );

  test.each(LANGUAGES)(
    '%s: the page shows it as the next section after "avisos"',
    async (lang, entries) => {
      await switchLanguage(i18n, lang);
      window.history.pushState({}, '', '/faq');
      render(<App />);

      await screen.findByRole('heading', { name: entries[0].q, level: 2 });
      await settle(globalThis.fetch);

      const ids = Array.from(document.querySelectorAll('details[id]')).map((row) => row.id);
      expect(ids.indexOf('contacto')).toBe(ids.indexOf('avisos') + 1);
      const row = document.getElementById('contacto');
      expect(row.querySelector('h2').textContent).toBe(CONTACTO[lang].q);
      expect(screen.getByText(CONTACTO[lang].a)).toBeInTheDocument();
      // An answer, not a way to somewhere else: no in-app link under it.
      expect(row.querySelector('a')).toBeNull();
    }
  );
});

describe('the ways in', () => {
  // Two of the FAQ's doors are pinned here. The third — the entry under the form
  // on /popin — is handed to `MagicLinkJoinPage`'s `children` slot, and
  // `pages/PopInPage.test.jsx` pins that wiring.
  test('/login offers it, which is what faqPath is for', async () => {
    window.history.pushState({}, '', '/login');
    render(<App />);

    await waitFor(() => expect(document.querySelector('a[href="/faq"]')).not.toBeNull());
    await settle(globalThis.fetch);
  });

  test('/legal offers it, and says which of the two is binding', async () => {
    window.history.pushState({}, '', '/legal');
    render(<App />);

    // Written inside the legal Markdown, so `MarkdownText` renders it: a path on
    // this site, so it opens in the same tab and a plain click is followed by the
    // router, like the links on the help page itself.
    const link = await waitFor(() => {
      const found = document.querySelector('a[href="/faq"]');
      expect(found).not.toBeNull();
      return found;
    });
    expect(link.getAttribute('target')).toBeNull();
    await settle(globalThis.fetch);

    await press(link);
    await settle(globalThis.fetch);
    await waitFor(() => expect(window.location.pathname).toBe('/faq'));
  });
});

// The question for whoever runs a group, copied letter by letter: it tells people what data
// they hold and what to do with it, so a rephrasing is a change to that, not a copy edit.
const DINAMIZAR = {
  es: {
    q: 'Si dinamizas un grupo',
    a: 'Puedes invitar y quitar miembros, escribir a todo el grupo, editar la colección y pasar a otros a dinamizarla contigo. En un grupo que lleva el equipo (no en una comunidad), también ves y respondes las solicitudes de todas sus cosas. Con eso tienes datos de otras personas: el correo de cada miembro, quién pide qué y cuándo. Y si tu biblioteca pide los datos de contacto al prestar, también los de quien se lleva cada cosa, mientras la tiene; esos no van en la copia de la colección, y de ellos respondes tú (término 9 de las condiciones). La copia de la colección (el JSON del menú) lleva todo lo demás: guárdala en un sitio seguro y no la reenvíes. Usa esos correos solo para el grupo. Si dejas de dinamizar, borra las copias que tengas.',
  },
  ca: {
    q: 'Si dinamitzes un grup',
    a: "Pots convidar i treure membres, escriure a tot el grup, editar la col·lecció i fer que altres la dinamitzin amb tu. En un grup que porta l'equip (no en una comunitat), també veus i respons les sol·licituds de totes les seves coses. Amb això tens dades d'altres persones: el correu de cada membre, qui demana què i quan. I si la teva biblioteca demana les dades de contacte en prestar, també les de qui s'emporta cada cosa, mentre la té; aquestes no van a la còpia de la col·lecció, i d'elles respons tu (terme 9 de les condicions). La còpia de la col·lecció (el JSON del menú) porta tota la resta: guarda-la en un lloc segur i no la reenviïs. Fes servir aquests correus només per al grup. Si deixes de dinamitzar, esborra les còpies que tinguis.",
  },
  en: {
    q: 'If you run a group',
    a: "You can invite and remove members, write to the whole group, edit the collection and bring others in to run it with you. In a group the team runs (not a community), you also see and answer the requests for all of its things. That gives you other people's data: each member's email, who asks for what and when. And if your library asks for contact details when lending, also those of whoever takes each thing, while they have it; those are not in the collection copy, and you answer for them (term 9 of the terms). The collection copy (the JSON in the menu) carries everything else: keep it somewhere safe and don't forward it. Use those emails only for the group. If you stop running it, delete the copies you have.",
  },
};

describe('the guide for whoever runs a group', () => {
  test.each(LANGUAGES)(
    '%s: the question is there with its stable anchor, word for word',
    (lang, entries) => {
      const entry = entries.find((e) => e.id === 'dinamizar');

      expect(entry).toBeDefined();
      expect({ q: entry.q, a: entry.a }).toEqual(DINAMIZAR[lang]);
    }
  );

  // The guide used to say the collection copy "carries them all" right after saying it does
  // not carry the borrowers' contact details: one sentence contradicted the other. It now says
  // the copy carries everything else, and that the person answers for those details.
  const COPY = {
    es: {
      now: 'lleva todo lo demás: guárdala',
      gone: 'los lleva todos: guárdala',
      term: 'término 9',
    },
    ca: {
      now: 'porta tota la resta: guarda-la',
      gone: 'les porta totes: guarda-la',
      term: 'terme 9',
    },
    en: {
      now: 'carries everything else: keep it',
      gone: 'carries all of it: keep it',
      term: 'term 9',
    },
  };

  test.each(LANGUAGES)(
    '%s: the collection copy carries "everything else", never "all of it"',
    (lang, entries) => {
      const { a } = entries.find((entry) => entry.id === 'dinamizar');

      expect(a.split(COPY[lang].now)).toHaveLength(2);
      expect(a).not.toContain(COPY[lang].gone);
      // The contact details stay out of the copy and are the group's own responsibility:
      // the sentence that says so comes before the one about the copy.
      expect(a.indexOf(COPY[lang].term)).toBeGreaterThan(-1);
      expect(a.indexOf(COPY[lang].term)).toBeLessThan(a.indexOf(COPY[lang].now));
    }
  );

  test('the path the app links to leads to that question, in every language', async () => {
    const { curatorGuidePath } = await import('./index');
    const [path, anchor] = curatorGuidePath.split('#');

    expect(path).toBe('/faq');
    for (const [, entries] of LANGUAGES) {
      expect(
        entries.some((e) => e.id === anchor),
        `no question for #${anchor}`
      ).toBe(true);
    }
  });

  test('opening the guide path lands on the question', async () => {
    const { curatorGuidePath } = await import('./index');
    const scrolled = vi.fn();
    Element.prototype.scrollIntoView = scrolled;
    window.history.pushState({}, '', curatorGuidePath);
    render(<App />);

    const heading = await screen.findByRole('heading', { name: DINAMIZAR.en.q, level: 2 });
    await settle(globalThis.fetch);

    await waitFor(() => expect(scrolled).toHaveBeenCalled());
    const row = heading.closest('details');
    expect(row.id).toBe('dinamizar');
    expect(row.open).toBe(true);
    expect(scrolled.mock.contexts.at(-1)).toBe(row);
  });
});

describe('the focus goes to the question named in the address', () => {
  const summaryOf = (id) => document.querySelector(`#${id} > summary`);

  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  test('opening /faq#precio leaves the focus on that question, without scrolling again', async () => {
    const focused = vi.spyOn(HTMLElement.prototype, 'focus');
    window.history.pushState({}, '', '/faq#precio');
    render(<App />);
    await pageArrives(globalThis.fetch);

    await waitFor(() => expect(summaryOf('precio')).toHaveFocus());
    expect(focused.mock.contexts.at(-1)).toBe(summaryOf('precio'));
    expect(focused.mock.calls.at(-1)).toEqual([{ preventScroll: true }]);
    focused.mockRestore();
  });

  test('arriving from another page, the question keeps it, not the title', async () => {
    window.history.pushState({}, '', '/login');
    render(<App />);
    await pageArrives(globalThis.fetch);

    await act(async () => {
      window.history.pushState({}, '', '/faq#dinamizar');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    await pageArrives(globalThis.fetch);

    await screen.findByRole('heading', { name: DINAMIZAR.en.q, level: 2 });
    await waitFor(() => expect(summaryOf('dinamizar')).toHaveFocus());
  });

  test('with no question named, the focus stays where it was', async () => {
    window.history.pushState({}, '', '/faq');
    render(<App />);
    await pageArrives(globalThis.fetch);
    await screen.findByRole('heading', { name: faqEn[0].q, level: 2 });

    expect(document.body).toHaveFocus();
  });
});

describe('the answer about the account says everything can be created, with nothing to ask for', () => {
  const SAYS = {
    es: 'Desde el primer minuto puedes crear cualquier colección: para regalar, vender, prestar, alquilar o gestionar un espacio que se reserva, por tu cuenta o con tu grupo.',
    ca: 'Des del primer minut pots crear qualsevol col·lecció: per regalar, vendre, deixar, llogar o gestionar un espai que es reserva, pel teu compte o amb el teu grup.',
    en: 'From the first minute you can create any collection: to give, sell, lend, rent or run a space people book, on your own or with your group.',
  };

  test.each(LANGUAGES)('in %s it ends with the sentence written for it', (lang, entries) => {
    const answer = entries.find((entry) => entry.id === 'probar').a;

    expect(answer.endsWith(SAYS[lang])).toBe(true);
  });

  test.each(LANGUAGES)(
    'in %s it does not talk about access, asking or permission',
    (lang, entries) => {
      const answer = entries.find((entry) => entry.id === 'probar').a;

      expect(answer).not.toMatch(
        /acceso|accés|access|pedir|demanar|ask for|permiso|permís|permission/i
      );
    }
  );
});

// The questions somebody types into a search box, in the order of the design, right behind
// "what is OIUEEI?". Their words are decisions: the ids are public addresses.
describe('the questions a search would bring somebody with', () => {
  const NEW = {
    'biblioteca-de-cosas': {
      es: '¿Qué es una biblioteca de cosas?',
      ca: 'Què és una biblioteca de coses?',
      en: 'What is a library of things?',
    },
    'prestar-vecinos': {
      es: '¿Cómo presto cosas a mis amigos o vecinos?',
      ca: 'Com presto coses als meus amics o veïns?',
      en: 'How do I lend things to my friends or neighbours?',
    },
    'segunda-mano': {
      es: '¿Sirve para dar una segunda vida a lo que ya no uso?',
      ca: 'Serveix per donar una segona vida al que ja no faig servir?',
      en: 'Can I give a second life to things I no longer use?',
    },
    diferencia: {
      es: '¿En qué se diferencia de una app de segunda mano?',
      ca: 'En què es diferencia d’una app de segona mà?',
      en: 'How is it different from a second-hand app?',
    },
    'amigos-primero': {
      es: '¿Por qué compartir con mi gente antes que comprar?',
      ca: 'Per què compartir amb la meva gent abans que comprar?',
      en: 'Why share with my own people before buying?',
    },
    cooperativas: {
      es: '¿Sirve para una cooperativa o una asociación?',
      ca: 'Serveix per a una cooperativa o una associació?',
      en: 'Is it any good for a co-op or an association?',
    },
    afa: {
      es: '¿Sirve para una AFA, un ateneo o un casal?',
      ca: 'Serveix per a una AFA, un ateneu o un casal?',
      en: 'Does it work for a parents’ association, a community centre or a social club?',
    },
    'entidad-datos': {
      es: 'Si somos una entidad, ¿quién es responsable de los datos?',
      ca: 'Si som una entitat, qui és responsable de les dades?',
      en: 'If we are an organisation, who is responsible for the data?',
    },
    memoria: {
      es: '¿Puedo sacar datos para una memoria o una subvención?',
      ca: 'Puc treure dades per a una memòria o una subvenció?',
      en: 'Can I get figures for an annual report or a grant?',
    },
    'compartir-coche': {
      es: '¿Se puede compartir un coche o una furgoneta entre varias personas?',
      ca: 'Poden diverses persones compartir un cotxe o una furgoneta?',
      en: 'Can several people share a car or a van?',
    },
    encargos: {
      es: '¿Puedo aceptar encargos, como un obrador?',
      ca: 'Puc acceptar encàrrecs, com un obrador?',
      en: 'Can I take orders, like a bakery?',
    },
    trueque: {
      es: '¿Cómo funciona el trueque?',
      ca: 'Com funciona un bescanvi?',
      en: 'How does a swap work?',
    },
    distinto: {
      es: '¿Qué hace distinto a OIUEEI?',
      ca: 'Què fa diferent OIUEEI?',
      en: 'What makes OIUEEI different?',
    },
  };

  test.each(LANGUAGES)(
    '%s: the thirteen come after "que-es", then the others in the order of the design',
    (lang, entries) => {
      const ids = Object.keys(NEW);
      expect(entries.slice(0, 25).map((entry) => entry.id)).toEqual([
        'que-es',
        ...ids,
        'programa',
        'vender-o-regalar',
        'varias-entidades',
        'montar',
        'local',
        'limites',
        'reservas-por-horas',
        'red-social',
        'compras',
        'cobros',
        'precio',
      ]);
      for (const id of ids) {
        const { q } = entries.find((entry) => entry.id === id);
        expect(q.replaceAll("'", '’'), id).toBe(NEW[id][lang]);
      }
    }
  );

  test.each(LANGUAGES)('%s: a landing and /faq answer the same question the same', (lang, faq) => {
    const asked = Object.values(landings.pages)
      .flatMap((page) => page[lang].questions)
      // Orders are asked about in other words on each: see the test of the landings' questions.
      .filter(
        (question) => question.id !== 'encargos' && faq.some((entry) => entry.id === question.id)
      );

    expect(asked.map((question) => question.id)).toEqual([
      'diferencia',
      'vender-o-regalar',
      'biblioteca-de-cosas',
      'prestar-vecinos',
      'varias-entidades',
      'montar',
      'local',
      'programa',
      'cobros',
      'reservas-por-horas',
      'compartir-coche',
      'trueque',
      'entidad-datos',
      'quien',
    ]);
    for (const { id, q, a } of asked) {
      const entry = faq.find((candidate) => candidate.id === id);
      expect(entry.a, id).toBe(a);
      // /faq has to say whom that one is for; the page for organisations already has.
      if (id !== 'entidad-datos') expect(entry.q, id).toBe(q);
    }
  });
});

// `/faq` and `/popin` have an address per language, which a search result points at, and the
// server writes the same words into each (`hosted/pages.py`, from `content/`).
describe('one address per language', () => {
  const ADDRESSES = [
    ['/es/faq', 'es', 'faq'],
    ['/ca/faq', 'ca', 'faq'],
    ['/es/popin', 'es', 'popin'],
    ['/ca/popin', 'ca', 'popin'],
  ];
  const HEADING = {
    faq: (lang) => doors.faq[lang].heading,
    popin: (l) => doors.popin[l].form.title,
  };

  test.each(ADDRESSES)('%s is in %s, whatever the reader had', async (path, lang, page) => {
    window.history.pushState({}, '', path);
    render(<App />);

    expect(
      await screen.findByRole('heading', { level: 1, name: HEADING[page](lang) })
    ).toBeInTheDocument();
    await settle(globalThis.fetch);
    await waitFor(() => expect(document.title).toBe(doors[page][lang].title));
    expect(i18n.language).toBe(lang);
    if (page === 'faq') {
      const [first] = LANGUAGES.find(([code]) => code === lang)[1];
      expect(await screen.findByRole('heading', { level: 2, name: first.q })).toBeInTheDocument();
    }
  });

  test.each(['/faq', '/popin'])('%s follows the language of the reader', async (path) => {
    await switchLanguage(i18n, 'ca');
    window.history.pushState({}, '', path);
    render(<App />);

    const page = path.slice(1);
    expect(
      await screen.findByRole('heading', { level: 1, name: HEADING[page]('ca') })
    ).toBeInTheDocument();
    await settle(globalThis.fetch);
    expect(i18n.language).toBe('ca');
  });

  test('the content names the address of every language', () => {
    for (const page of ['faq', 'popin']) {
      expect(doors[page].paths).toEqual({ en: `/${page}`, es: `/es/${page}`, ca: `/ca/${page}` });
      for (const path of Object.values(doors[page].paths)) {
        expect(deploymentRoutes.map((route) => route.path)).toContain(path);
      }
    }
  });
});

// Every question a landing or the front page asks is in /faq: each says that the rest are
// there, and a reader who goes looking for one of them finds it.
describe('the help page holds every question the marketing pages ask', () => {
  test('only the page for organisations has a line of its own, and it does not say they all are', () => {
    const own = Object.entries(landings.pages).filter(([, page]) => page.en.more);

    expect(own.map(([id]) => id)).toEqual(['orgs']);
    for (const lang of ['es', 'ca', 'en']) {
      const { more } = landings.pages.orgs[lang];
      expect(more.before + more.faq + more.between + more.write + more.after).not.toMatch(
        /todas|totes|all/i
      );
    }
  });

  test.each(LANGUAGES)('%s', (lang, entries) => {
    const asked = [
      ...front[lang].questions,
      // A page whose questions are not all there says so under them, in a `more` line of its own.
      ...Object.values(landings.pages)
        .filter((page) => !page[lang].more)
        .flatMap((page) => page[lang].questions),
    ].filter((question) => !question.front);

    expect(asked).toHaveLength(16);
    for (const { id, q, a } of asked) {
      const entry = entries.find((candidate) => candidate.id === id);
      // /faq asks about orders in its own words, so only that it is there is pinned.
      expect(entry, id).toBeDefined();
      if (id === 'encargos') continue;
      expect(entry.q, id).toBe(q);
      // The price has been its own answer in /faq since before the front page had one.
      if (id !== 'precio') expect(entry.a, id).toBe(a);
    }
  });
});

// Two of the six questions about what the app does not do, limits, money, notices and who runs
// it sit inside an existing run of questions: they stay where the reader of that run expects them.
describe('where the notices and the operator are answered', () => {
  test.each(LANGUAGES)('%s: avisos follows reservas, quien follows terminado', (lang, entries) => {
    const ids = entries.map((entry) => entry.id);

    expect(ids.indexOf('avisos'), lang).toBe(ids.indexOf('reservas') + 1);
    expect(ids.indexOf('quien'), lang).toBe(ids.indexOf('terminado') + 1);
    expect(ids.indexOf('reservas'), lang).toBeGreaterThan(-1);
    expect(ids.indexOf('terminado'), lang).toBeGreaterThan(-1);
  });
});

// A public group is opened by anybody with the link, who may join it: a stall is born public.
describe('who gets to see a group is said of the private ones', () => {
  const PRIVATE = { es: /privad/i, ca: /privad|privat/i, en: /private/i };
  const CLAIMS = {
    es: /solo (lo|la) ve la gente que invitas|quién entra lo decide/i,
    ca: /només (ho|la) veu la gent que convides|qui hi entra ho decideix/i,
    en: /only the people you invite|who (comes|gets) in is/i,
  };
  const texts = (value) =>
    typeof value === 'string' ? [value] : Object.values(value ?? {}).flatMap(texts);

  test.each(LANGUAGES)('%s', (lang, entries) => {
    const said = [
      ...texts(entries),
      ...texts(front[lang]),
      ...Object.values(landings.pages).flatMap((page) => texts(page[lang])),
    ];
    const claiming = said.filter((text) => CLAIMS[lang].test(text));

    expect(claiming.length).toBeGreaterThan(0);
    for (const text of claiming) expect(text).toMatch(PRIVATE[lang]);
  });

  const answer = (entries, id) => entries.find((entry) => entry.id === id).a;
  const DIFFERENCE = {
    es: 'que decide si es privado, solo para quien invita, o público, para quien tenga el enlace.',
    ca: "que decideix si és privat, només per a qui convida, o públic, per a qui tingui l'enllaç.",
    en: "who decides whether it's private, just for the people they invite, or public, for anyone with the link.",
  };

  test.each(LANGUAGES)('%s says both kinds of group apart', (lang, entries) => {
    expect(answer(entries, 'diferencia')).toContain(DIFFERENCE[lang]);
  });

  test.each(LANGUAGES)('%s: a link of /faq to the door stays in the language', async (lang) => {
    await switchLanguage(i18n, lang);
    window.history.pushState({}, '', lang === 'en' ? '/faq' : `/${lang}/faq`);
    render(<App />);
    await screen.findByRole('heading', { level: 1, name: doors.faq[lang].heading });
    await waitFor(() => expect(document.querySelector('#probar a')).not.toBeNull());
    await settle(globalThis.fetch);

    expect(document.querySelector('#probar a')).toHaveAttribute(
      'href',
      lang === 'en' ? '/popin' : `/${lang}/popin`
    );
  });
});

// A public group lets in whoever has its link, so nothing here may promise that there are no
// strangers, nor that what somebody creates is for the invited alone.
describe('no page promises that there are no strangers', () => {
  const texts = (value) =>
    typeof value === 'string' ? [value] : Object.values(value ?? {}).flatMap(texts);

  const PROMISE = {
    es: /desconocid|privadas para quien invites/i,
    ca: /desconegu|privades per a qui convidis/i,
    en: /strangers|private to the people you invite/i,
  };

  test.each(LANGUAGES)('%s', (lang, entries) => {
    const said = [
      ...texts(entries),
      ...texts(front[lang]),
      ...texts(demos[lang]),
      ...texts(doors.faq[lang]),
      ...texts(doors.popin[lang]),
      ...texts(deploymentI18n[lang]),
      ...texts(landings.common[lang]),
      ...Object.values(landings.pages).flatMap((page) => texts(page[lang])),
    ];

    expect(said.length).toBeGreaterThan(100);
    expect(said.filter((text) => PROMISE[lang].test(text))).toEqual([]);
  });

  const NOW = {
    es: [
      'Pensado para gente que se conoce: sin envíos y sin comisiones.',
      'privadas o públicas, como tú decidas',
    ],
    ca: [
      'Pensat per a gent que es coneix: sense enviaments ni comissions.',
      'privades o públiques, com tu decideixis',
    ],
    en: [
      'Made for people who know each other: no posting, no fees.',
      'private or public, as you decide',
    ],
  };

  test.each(LANGUAGES)('%s says what it does promise', (lang) => {
    const [card, note] = NOW[lang];

    expect(landings.pages.give[lang].cards[1]).toBe(card);
    expect(deploymentI18n[lang].demoNotice.realNote).toContain(note);
  });
});

// The summary downloaded from a group counts bookings, loans, things added and invitations over
// 90 days, plus how many members and things there are now. It does not count sign-ups.
describe('what the groups summary is said to hold', () => {
  const NEVER = { es: /\baltas\b/i, ca: /\baltes\b/i, en: /sign-ups/i };

  test.each(LANGUAGES)('%s: neither answer about it promises sign-ups', (lang, entries) => {
    const answers = [
      entries.find((entry) => entry.id === 'memoria').a,
      landings.pages.orgs[lang].questions.find((question) => question.id === 'sacar-datos').a,
    ];

    for (const answer of answers) {
      expect(answer).not.toMatch(NEVER[lang]);
      expect(answer).toMatch(/90/);
    }
  });
});
