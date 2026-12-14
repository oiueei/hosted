import doors from './content/doors.json';

/**
 * The copy for this deployment's own pages, merged into the `translation`
 * namespace at startup (see `i18n/index.js`).
 *
 * It lives here rather than in `i18n/locales/*.json` because those three files
 * are edited constantly upstream, and every string this deployment adds to them
 * would be a merge conflict on every release.
 *
 * The words of `/popin` and the heading and titles of `/faq` are in `content/doors.json`,
 * which the server reads too.
 */

export const deploymentI18n = {
  en: {
    popin: doors.popin.en.form,
    // The "you're looking at demo data" banner. The product (`DemoNotice`)
    // renders it on every page of an `is_onboarding` collection, but only once
    // these three keys exist — see SELF_HOSTING.md §4.
    demoNotice: {
      title: 'This is a demo collection',
      body: 'The example collections are shared with everyone who pops in, and get reset every so often — reserving, borrowing or buying here does nothing real. Click around and see how OIUEEI works.',
      realNote:
        'Collections you create yourself are the real thing: private or public, as you decide, and never reset.',
    },
    // The beta notice on /new: the general one, and the one for somebody invited in
    // person at the start (their mark says it is free for as long as the site exists).
    newCollectionNotice: {
      generalLabel: 'Beta',
      general:
        "OIUEEI is in beta: creating collections costs nothing. One day we'll start charging; we'll let you know well in advance and you'll get a year free.",
      earlyLabel: 'Early adopter',
      early:
        'Thank you for being here from the start: for you, OIUEEI is free for as long as oiueei.com exists.',
    },
    login: {
      operator:
        'Your data is stored on European servers. The person who maintains OIUEEI lives in Barcelona and is named, in full, in the legal notice.',
    },
    faqPage: {
      pageTitle: doors.faq.en.heading,
    },
    titles: {
      popin: doors.popin.en.title,
      faqPage: doors.faq.en.title,
    },
  },
  es: {
    popin: doors.popin.es.form,
    demoNotice: {
      title: 'Esto es una colección de demostración',
      body: 'Las colecciones de ejemplo son compartidas por todo el que entra, y se reinician cada cierto tiempo: reservar, pedir prestado o comprar aquí no ejecuta ninguna acción real. Prueba lo que quieras y mira cómo funciona OIUEEI.',
      realNote:
        'Las colecciones que crees tú son de verdad: privadas o públicas, como tú decidas, y no se reinician nunca.',
    },
    newCollectionNotice: {
      generalLabel: 'Beta',
      general:
        'OIUEEI está en beta: crear colecciones no cuesta nada. Algún día pasaremos a cobrar; te avisaremos con tiempo y tendrás un año gratis.',
      earlyLabel: 'Early adopter',
      early:
        'Gracias por estar desde el principio: para ti, OIUEEI es gratis mientras exista oiueei.com.',
    },
    login: {
      operator:
        'Tus datos se guardan en servidores europeos. Quien mantiene OIUEEI vive en Barcelona y da la cara con nombre y apellidos en el aviso legal.',
    },
    faqPage: {
      pageTitle: doors.faq.es.heading,
    },
    titles: {
      popin: doors.popin.es.title,
      faqPage: doors.faq.es.title,
    },
  },
  ca: {
    popin: doors.popin.ca.form,
    demoNotice: {
      title: 'Això és una col·lecció de demostració',
      body: "Les col·leccions d'exemple són compartides per tothom qui entra, i es reinicien cada cert temps: reservar, demanar en préstec o comprar aquí no executa cap acció real. Prova el que vulguis i mira com funciona OIUEEI.",
      realNote:
        'Les col·leccions que creïs tu són de debò: privades o públiques, com tu decideixis, i no es reinicien mai.',
    },
    newCollectionNotice: {
      generalLabel: 'Beta',
      general:
        "OIUEEI està en beta: crear col·leccions no costa res. Algun dia passarem a cobrar; t'avisarem amb temps i tindràs un any gratis.",
      earlyLabel: 'Early adopter',
      early:
        'Gràcies per ser-hi des del principi: per a tu, OIUEEI és gratis mentre existeixi oiueei.com.',
    },
    login: {
      operator:
        "Les teves dades es guarden en servidors europeus. Qui manté OIUEEI viu a Barcelona i hi dona la cara amb nom i cognoms a l'avís legal.",
    },
    faqPage: {
      pageTitle: doors.faq.ca.heading,
    },
    titles: {
      popin: doors.popin.ca.title,
      faqPage: doors.faq.ca.title,
    },
  },
};
