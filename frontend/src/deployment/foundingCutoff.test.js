import { describe, test, expect } from 'vitest';
import es from '../legal/es';
import ca from '../legal/ca';
import en from '../legal/en';
import faqEs from './faq/es';
import faqCa from './faq/ca';
import faqEn from './faq/en';
import { readFileSync } from 'node:fs';
import { FOUNDING_CUTOFF, cutoffLong } from './foundingCutoff';

/**
 * The day the conditions changed, and where it is said. The conditions used to promise that the
 * accounts created in testing stay free; they now promise it for the accounts created up to a
 * day. That day is one constant, and what a reader sees (term 3, the last-updated line, the
 * answer about the price) is read from it in each language, so none of them can name another.
 */

const LONG = { es: '1 de diciembre de 2026', ca: '1 de desembre de 2026', en: '1 December 2026' };
const LEGAL = { es, ca, en };
// The source of each text: the last-updated line must not call `cutoffLong`.
const legalSources = Object.fromEntries(
  ['es', 'ca', 'en'].map((lang) => [lang, readFileSync(`src/legal/${lang}.js`, 'utf8')])
);
const FAQ = { es: faqEs, ca: faqCa, en: faqEn };

const term3 = (text) => text.split('\n').find((line) => line.startsWith('3. **'));
const price = (lang) => FAQ[lang].find((entry) => entry.id === 'precio').a;

describe('the cutoff, as a reader reads it', () => {
  test('it is the first of December 2026 and is written long in each language', () => {
    expect(FOUNDING_CUTOFF).toBe('2026-12-01');
    for (const lang of Object.keys(LONG)) expect(cutoffLong(lang)).toBe(LONG[lang]);
  });

  test('another day follows its own date, not this one', () => {
    expect(cutoffLong('es', '2027-03-09')).toBe('9 de marzo de 2027');
    expect(cutoffLong('ca', '2027-03-09')).toBe('9 de març de 2027');
    expect(cutoffLong('en', '2027-03-09')).toBe('9 March 2027');
  });
});

describe.each(Object.keys(LONG))('in %s', (lang) => {
  test('term 3 names the cutoff', () => {
    expect(term3(LEGAL[lang])).toContain(LONG[lang]);
  });

  test('the last-updated line is a date of its own, written out, not read from the cutoff', () => {
    const line = LEGAL[lang].split('\n').find((l) => /^\*[^*]+: .+\.\*$/.test(l));

    expect(line).toContain(LONG[lang]);
    expect(legalSources[lang]).not.toMatch(
      /(Última actualización|Darrera actualització|Last updated)[^\n]*cutoffLong/
    );
  });

  test('the answer about the price names the cutoff and the year free', () => {
    expect(price(lang)).toContain(LONG[lang]);
    expect(price(lang)).toMatch(/un año gratis|un any gratis|a year free/);
  });

  test('neither says any more that the accounts of the testing stage stay free', () => {
    const old =
      /creadas durante la alfa|creadas en esta etapa|creats durant l'alfa|creats en aquesta etapa|created during the alpha|created during this stage/i;

    expect(term3(LEGAL[lang])).not.toMatch(old);
    expect(price(lang)).not.toMatch(old);
  });
});

describe('term 3 and the price answer, word for word', () => {
  test('es', () => {
    expect(term3(es)).toBe(
      '3. **Precio.** Mientras OIUEEI esté en pruebas (alfa y beta), crear colecciones es **gratuito**. Más adelante pasará a ser de pago; lo anunciaremos aquí y en estos términos con antelación, y quien tenga cuenta en ese momento tendrá un año gratis desde entonces. Las cuentas creadas hasta el 1 de diciembre de 2026 siguen siendo gratuitas, como decía la versión anterior de este término.'
    );
    expect(price('es')).toBe(
      'Nada mientras OIUEEI está en pruebas. Más adelante pasará a ser de pago: lo anunciaremos aquí y en las condiciones con antelación, y quien tenga cuenta en ese momento tendrá un año gratis desde entonces. Las cuentas creadas hasta el 1 de diciembre de 2026 siguen siendo gratuitas (término 3 de las condiciones).'
    );
  });

  test('ca', () => {
    expect(term3(ca)).toBe(
      "3. **Preu.** Mentre OIUEEI sigui en proves (alfa i beta), crear col·leccions és **gratuït**. Més endavant passarà a ser de pagament; ho anunciarem aquí i en aquests termes amb antelació, i qui tingui compte en aquell moment tindrà un any gratis des d'aleshores. Els comptes creats fins al 1 de desembre de 2026 continuen sent gratuïts, com deia la versió anterior d'aquest terme."
    );
    expect(price('ca')).toBe(
      "Res mentre OIUEEI és en proves. Més endavant passarà a ser de pagament: ho anunciarem aquí i a les condicions amb antelació, i qui tingui compte en aquell moment tindrà un any gratis des d'aleshores. Els comptes creats fins al 1 de desembre de 2026 continuen sent gratuïts (terme 3 de les condicions)."
    );
  });

  test('en', () => {
    expect(term3(en)).toBe(
      '3. **Price.** While OIUEEI is in testing (alpha and beta), creating collections is **free**. Later it will become paid; we will announce it here and in these terms in advance, and anyone with an account at that point will get a year free from then on. Accounts created up to 1 December 2026 stay free, as the previous version of this term said.'
    );
    expect(price('en')).toBe(
      'Nothing while OIUEEI is in testing. Later it will become paid: we will announce it here and in the conditions in advance, and anyone with an account at that point will get a year free from then on. Accounts created up to 1 December 2026 stay free (term 3 of the conditions).'
    );
  });
});
