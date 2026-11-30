/**
 * The day the conditions changed: accounts created up to and including it stay free.
 *
 * **The cutoff never moves once deployed**: it is who was promised free for ever. Updating
 * `/legal` changes its own last-updated line, never this day.
 *
 * Written once here, with its long form in each language, and read by the `/legal` text
 * (term 3) and the FAQ answer about the price. The server has its
 * own copy (`hosted/terms.py`); a test reads both so they cannot come apart.
 */
export const FOUNDING_CUTOFF = '2026-12-01';

const MONTHS = {
  es: [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ],
  ca: [
    'gener',
    'febrer',
    'març',
    'abril',
    'maig',
    'juny',
    'juliol',
    'agost',
    'setembre',
    'octubre',
    'novembre',
    'desembre',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
};

/** The cutoff as a person reads it: «1 de diciembre de 2026», «1 de desembre de 2026», «1 December 2026». */
export function cutoffLong(language, cutoff = FOUNDING_CUTOFF) {
  const [year, month, day] = cutoff.split('-').map(Number);
  const name = MONTHS[language][month - 1];
  if (language === 'en') return `${day} ${name} ${year}`;
  return `${day} de ${name} de ${year}`;
}
