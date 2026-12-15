import { describe, test, expect } from 'vitest';
import es from '../legal/es';
import ca from '../legal/ca';
import en from '../legal/en';
import faqEs from './content/faq/es.json';
import faqCa from './content/faq/ca.json';
import faqEn from './content/faq/en.json';

/**
 * What the conditions (term 3) and the FAQ say about the price. Neither promises that accounts
 * created up to some day stay free: who creates for free is a list the operator keeps.
 */

const LEGAL = { es, ca, en };
const FAQ = { es: faqEs, ca: faqCa, en: faqEn };

const term3 = (lang) => LEGAL[lang].split('\n').find((line) => line.startsWith('3. **'));
const price = (lang) => FAQ[lang].find((entry) => entry.id === 'precio').a;

const TERM_3 = {
  es: '3. **Precio.** Mientras OIUEEI esté en pruebas (alfa y beta), crear colecciones es **gratuito**. Más adelante pasará a ser de pago; lo anunciaremos aquí y en estos términos con antelación, y quien tenga cuenta en ese momento tendrá un año gratis desde entonces. Las cuentas con la marca «Early adopter», que se dio a quien llegó primero, no pagarán mientras exista oiueei.com.',
  ca: "3. **Preu.** Mentre OIUEEI sigui en proves (alfa i beta), crear col·leccions és **gratuït**. Més endavant passarà a ser de pagament; ho anunciarem aquí i en aquests termes amb antelació, i qui tingui compte en aquell moment tindrà un any gratis des d'aleshores. Els comptes amb la marca «Early adopter», que es va donar a qui va arribar primer, no pagaran mentre existeixi oiueei.com.",
  en: '3. **Price.** While OIUEEI is in testing (alpha and beta), creating collections is **free**. Later it will become paid; we will announce it here and in these terms in advance, and anyone with an account at that point will get a year free from then on. Accounts with the "Early adopter" mark, given to whoever came first, will not pay for as long as oiueei.com exists.',
};
const PRICE = {
  es: 'Nada mientras OIUEEI está en beta. Más adelante pasará a ser de pago: lo anunciaremos aquí y en las condiciones con antelación, y quien tenga cuenta en ese momento tendrá un año gratis desde entonces.',
  ca: "Res mentre OIUEEI és en beta. Més endavant passarà a ser de pagament: ho anunciarem aquí i a les condicions amb antelació, i qui tingui compte en aquell moment tindrà un any gratis des d'aleshores.",
  en: 'Nothing while OIUEEI is in beta. Later it will become paid: we will announce it here and in the conditions in advance, and anyone with an account at that point will get a year free from then on.',
};
const UPDATED = {
  es: '*Última actualización: 15 de diciembre de 2026.*',
  ca: '*Darrera actualització: 15 de desembre de 2026.*',
  en: '*Last updated: 15 December 2026.*',
};

describe.each(['es', 'ca', 'en'])('in %s', (lang) => {
  test('neither term 3 nor the price answer names a cutoff date', () => {
    // Any year would be one: neither text has another reason to carry a date.
    expect(term3(lang)).not.toMatch(/20\d\d/);
    expect(price(lang)).not.toMatch(/20\d\d/);
  });

  test('both read word for word', () => {
    expect(term3(lang)).toBe(TERM_3[lang]);
    expect(price(lang)).toBe(PRICE[lang]);
  });

  test('the conditions say when they were last updated', () => {
    expect(LEGAL[lang]).toContain(UPDATED[lang]);
  });
});
