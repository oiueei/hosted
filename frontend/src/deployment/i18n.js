/**
 * The copy for this deployment's own pages, merged into the `translation`
 * namespace at startup (see `i18n/index.js`).
 *
 * It lives here rather than in `i18n/locales/*.json` because those three files
 * are edited constantly upstream, and every string this deployment adds to them
 * would be a merge conflict on every release.
 */

export const deploymentI18n = {
  en: {
    popin: {
      title: 'Come meet us!',
      description:
        "Enter your email and we'll send you a magic link. One click and you're in — no password, no faff. OIUEEI is in beta: it works and groups use it, but we are still polishing it and you will find rough edges.",
      emailLabel: 'Email',
      emailPlaceholder: 'you@email.com',
      join: 'Pop in',
      joining: 'Sending…',
      magicLinkSent: 'Magic link sent! Check your inbox and click the link to join.',
      closeThisTab: 'You can close this tab now — the link is on its way to your inbox.',
      errorSendingLink: 'Error sending link.',
      faqLink: 'Frequently asked questions',
    },
    // The "you're looking at demo data" banner. The product (`DemoNotice`)
    // renders it on every page of an `is_onboarding` collection, but only once
    // these three keys exist — see SELF_HOSTING.md §4.
    demoNotice: {
      title: 'This is a demo collection',
      body: 'The example collections are shared with everyone who pops in, and get reset every so often — reserving, borrowing or buying here does nothing real. Click around and see how OIUEEI works.',
      realNote:
        'Collections you create yourself are the real thing: private to the people you invite, and never reset.',
    },
    // The beta notice on /new: the general one, and the one for somebody invited in
    // person at the start (their mark says it is free for ever).
    newCollectionNotice: {
      generalLabel: 'Beta',
      general:
        "OIUEEI is in beta: creating collections costs nothing. One day we'll start charging; we'll let you know well in advance and you'll get a year free.",
      earlyLabel: 'Early adopter',
      early: 'Thank you for being here from the start: for you, OIUEEI is free forever.',
    },
    login: {
      operator:
        'Everything that touches your data runs on European servers. The person who maintains OIUEEI lives in Barcelona and is named, in full, in the legal notice.',
    },
    faqPage: {
      pageTitle: 'Frequently asked questions',
    },
    titles: {
      popin: 'Pop in — OIUEEI',
      faqPage: 'Frequently asked questions — OIUEEI',
    },
  },
  es: {
    popin: {
      title: '¡Ven a conocernos!',
      description:
        'Introduce tu email y te enviaremos un enlace mágico. Un clic y ya estás dentro — sin contraseñas, sin líos. OIUEEI está en beta: ya funciona y hay grupos que lo usan, pero aún lo estamos puliendo y encontrarás detalles por arreglar.',
      emailLabel: 'Email',
      emailPlaceholder: 'tu@email.com',
      join: 'Pásate',
      joining: 'Enviando…',
      magicLinkSent: '¡Enlace enviado! Revisa tu bandeja de entrada y pulsa el enlace para unirte.',
      closeThisTab:
        'Ya puedes cerrar esta pestaña — el enlace está de camino a tu bandeja de entrada.',
      errorSendingLink: 'Error al enviar el enlace.',
      faqLink: 'Preguntas frecuentes',
    },
    demoNotice: {
      title: 'Esto es una colección de demostración',
      body: 'Las colecciones de ejemplo son compartidas por todo el que entra, y se reinician cada cierto tiempo: reservar, pedir prestado o comprar aquí no ejecuta ninguna acción real. Prueba lo que quieras y mira cómo funciona OIUEEI.',
      realNote:
        'Las colecciones que crees tú son de verdad: privadas para quien invites, y no se reinician nunca.',
    },
    newCollectionNotice: {
      generalLabel: 'Beta',
      general:
        'OIUEEI está en beta: crear colecciones no cuesta nada. Algún día pasaremos a cobrar; te avisaremos con tiempo y tendrás un año gratis.',
      earlyLabel: 'Early adopter',
      early: 'Gracias por estar desde el principio: para ti, OIUEEI es gratis para siempre.',
    },
    login: {
      operator:
        'Todo lo que toca tus datos funciona en servidores europeos. Quien mantiene OIUEEI vive en Barcelona y da la cara con nombre y apellidos en el aviso legal.',
    },
    faqPage: {
      pageTitle: 'Preguntas frecuentes',
    },
    titles: {
      popin: 'Pásate — OIUEEI',
      faqPage: 'Preguntas frecuentes — OIUEEI',
    },
  },
  ca: {
    popin: {
      title: 'Vine a conèixer-nos!',
      description:
        "Introdueix el teu correu i t'enviarem un enllaç màgic. Un clic i ja hi ets — sense contrasenya, sense complicacions. OIUEEI és en beta: ja funciona i hi ha grups que l'utilitzen, però encara l'estem polint i trobaràs detalls per arreglar.",
      emailLabel: 'Correu',
      emailPlaceholder: 'tu@correu.com',
      join: 'Passa',
      joining: 'Enviant…',
      magicLinkSent: "Enllaç enviat! Revisa la safata d'entrada i fes clic a l'enllaç per unir-te.",
      closeThisTab:
        "Ja pots tancar aquesta pestanya — l'enllaç ja és de camí a la teva safata d'entrada.",
      errorSendingLink: "Error en enviar l'enllaç.",
      faqLink: 'Preguntes freqüents',
    },
    demoNotice: {
      title: 'Això és una col·lecció de demostració',
      body: "Les col·leccions d'exemple són compartides per tothom qui entra, i es reinicien cada cert temps: reservar, demanar en préstec o comprar aquí no executa cap acció real. Prova el que vulguis i mira com funciona OIUEEI.",
      realNote:
        'Les col·leccions que creïs tu són de debò: privades per a qui convidis, i no es reinicien mai.',
    },
    newCollectionNotice: {
      generalLabel: 'Beta',
      general:
        "OIUEEI està en beta: crear col·leccions no costa res. Algun dia passarem a cobrar; t'avisarem amb temps i tindràs un any gratis.",
      earlyLabel: 'Early adopter',
      early: 'Gràcies per ser-hi des del principi: per a tu, OIUEEI és gratis per sempre.',
    },
    login: {
      operator:
        "Tot allò que toca les teves dades funciona en servidors europeus. Qui manté OIUEEI viu a Barcelona i hi dona la cara amb nom i cognoms a l'avís legal.",
    },
    faqPage: {
      pageTitle: 'Preguntes freqüents',
    },
    titles: {
      popin: 'Passa — OIUEEI',
      faqPage: 'Preguntes freqüents — OIUEEI',
    },
  },
};
