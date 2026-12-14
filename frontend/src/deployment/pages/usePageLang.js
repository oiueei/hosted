import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';

/** The language of the copy for the one the app is in (eu and gl fall back to es, as there). */
function copyLang(language) {
  const base = String(language || 'en').split('-')[0];
  if (['en', 'es', 'ca'].includes(base)) return base;
  return base === 'eu' || base === 'gl' ? 'es' : 'en';
}

/**
 * The language of a page of this deployment that has an address per language.
 *
 * `/es…` and `/ca…` say the language themselves, and the rest of the app (the footer,
 * and whatever the reader opens next) follows it, and keeps it, as if they had chosen
 * it. Any other address follows the reader's language and leaves it alone.
 *
 * `prefix` is what goes in front of another such address to stay in the same one.
 */
export default function usePageLang() {
  const { i18n } = useTranslation();
  const { pathname } = useLocation();
  const addressLang = pathname.toLowerCase().match(/^\/(es|ca)(?=\/|$)/)?.[1];

  useEffect(() => {
    if (addressLang && i18n.language !== addressLang) i18n.changeLanguage(addressLang);
  }, [addressLang, i18n, i18n.language]);

  return {
    lang: addressLang ?? copyLang(i18n.language),
    prefix: addressLang ? `/${addressLang}` : '',
  };
}
