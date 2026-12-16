import { describe, test, expect } from 'vitest';
import es from '../legal/es';
import ca from '../legal/ca';
import en from '../legal/en';

/**
 * The privacy section of `/legal` names Cloudflare, which holds the domain's DNS and
 * answers the www redirect, and says what it sees. The wording is the operator's own,
 * and pinned as written: a rephrasing here is a change to what the operator tells
 * people it does with their data, not a copy edit. The same section of the page names
 * the owner's address, which is the one without www.
 */
const APPROVED = {
  es: [
    es,
    'Cloudflare (el DNS del dominio y la redirección de www.oiueei.com a oiueei.com, red global; empresa estadounidense — solo ve la dirección IP, la dirección pedida y el navegador de esas visitas; la app no pasa por Cloudflare)',
    'el titular de oiueei.com es:',
  ],
  ca: [
    ca,
    "Cloudflare (el DNS del domini i la redirecció de www.oiueei.com a oiueei.com, xarxa global; empresa estatunidenca — només veu l'adreça IP, l'adreça demanada i el navegador d'aquestes visites; l'app no passa per Cloudflare)",
    'el titular de oiueei.com és:',
  ],
  en: [
    en,
    "Cloudflare (the domain's DNS and the redirect from www.oiueei.com to oiueei.com, global network; US company — it only sees the IP address, the address asked for and the browser of those visits; the app does not go through Cloudflare)",
    'the owner of oiueei.com is:',
  ],
};

describe('/legal says what Cloudflare sees', () => {
  test.each(Object.keys(APPROVED))('%s: the approved wording, as written', (lang) => {
    const [text, approved] = APPROVED[lang];

    expect(text).toContain(approved);
  });

  test.each(Object.keys(APPROVED))('%s: Cloudflare has one entry among the processors', (lang) => {
    const [text, approved] = APPROVED[lang];

    // The entry names it twice itself; nothing outside the entry does.
    expect(text.replace(approved, '')).not.toContain('Cloudflare');
  });

  test.each(Object.keys(APPROVED))('%s: the owner’s line gives the address without www', (lang) => {
    const [text, , owner] = APPROVED[lang];

    expect(text).toContain(owner);
  });
});
