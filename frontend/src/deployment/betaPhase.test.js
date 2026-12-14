import { describe, test, expect } from 'vitest';

import { deploymentI18n } from './i18n';
import faqEs from './content/faq/es.json';
import faqCa from './content/faq/ca.json';
import faqEn from './content/faq/en.json';
import es from '../legal/es';
import ca from '../legal/ca';
import en from '../legal/en';

/**
 * OIUEEI is in beta. `test/betaPhase.test.js` holds the locales to it; this holds the words
 * that are this deployment's own: its pages, its FAQ and its legal notice.
 */

// The generation born from the 2010s is called Alpha: that is not the phase.
const GENERATION = /(Generation|Generación|Generació) (Alpha|Alfa)/g;
const PHASE = /\b(alpha|alfa)\b/i;

// The price term names the testing period as "alpha and beta": it says how long creating is
// free, not which phase this is (`legalPrice.test.js` pins it word for word).
const withoutPriceTerm = (text) =>
  text
    .split('\n')
    .filter((line) => !line.startsWith('3. **'))
    .join('\n');

const TEXTS = {
  es: [deploymentI18n.es, faqEs, withoutPriceTerm(es)],
  ca: [deploymentI18n.ca, faqCa, withoutPriceTerm(ca)],
  en: [deploymentI18n.en, faqEn, withoutPriceTerm(en)],
};

describe.each(['es', 'ca', 'en'])('in %s', (lang) => {
  test('nothing this deployment writes says it is in alpha', () => {
    expect(JSON.stringify(TEXTS[lang]).replace(GENERATION, '')).not.toMatch(PHASE);
  });
});
