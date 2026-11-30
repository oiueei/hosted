import { describe, test, expect } from 'vitest';
import es from '../legal/es';
import ca from '../legal/ca';
import en from '../legal/en';

/**
 * `/legal` and the page that used to ask for access. The page is gone and nothing counts
 * its sections or its button any more, so the privacy text must not keep describing a
 * counter that does not run: what it says it counts has to be what is counted.
 * What is still counted, by device, stays described.
 */

const TEXTS = {
  en: { text: en, gone: /request-access page/i, device: '**What we count (numbers only):**' },
  es: { text: es, gone: /página de pedir acceso/i, device: '**Lo que contamos (solo números):**' },
  ca: { text: ca, gone: /pàgina de demanar accés/i, device: '**El que comptem (només números):**' },
};

describe('/legal after the request-access page', () => {
  test.each(Object.keys(TEXTS))('%s no longer describes a counter that does not run', (lang) => {
    const { text, gone } = TEXTS[lang];

    expect(text).not.toMatch(gone);
  });

  test.each(Object.keys(TEXTS))('%s still describes what is counted by device', (lang) => {
    const { text, device } = TEXTS[lang];

    expect(text.split('\n\n').some((p) => p.trim().startsWith(device))).toBe(true);
  });
});
