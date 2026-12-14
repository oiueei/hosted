/**
 * The help page's questions and answers: loads one language, and one language only.
 *
 * This deployment's content, not the product's: what it costs, who runs it, what state it is
 * in and what the door at /popin does are all one operator's answers, which is why the whole
 * page lives in `src/deployment/`. A self-hoster copying these sentences would be publishing
 * claims that are not theirs.
 *
 * The words are in `content/faq/{lang}.json`, which the server reads too (`hosted/pages.py`
 * writes them into the HTML of `/faq`). Each file is an array, so that every question has a
 * stable anchor (`/faq#precio`) worth pasting into a chat and the three languages can be
 * checked against each other by `id`:
 *
 *   id    stable and shared across languages, in Spanish like the rest of the repo's codes.
 *         Changing one breaks links that are already circulating.
 *   q     the question. The page renders it as its own `<h2>`.
 *   a     the answer in Markdown: paragraphs, `-` lists and `**bold**`, which is all the
 *         server's side renders.
 *   link  optional destination inside the app. A separate field rather than a Markdown link
 *         because `MarkdownText` opens every anchor with target="_blank", right for an
 *         outside link and wrong for /legal, and that component is shared with upstream.
 *
 * Rules the answers live by: each one checkable against the product as it is today, a few
 * sentences, understandable pulled out of context. No placeholder ever ships.
 *
 * `LegalPage` imports its three texts eagerly and pays for all of them; this is a dynamic
 * import per language, so a reader downloads the chunk they can actually read.
 *
 * The fallback is a genuine last resort rather than a routine path: the page asks for one of
 * these three. It is `en` because that is the app's own `fallbackLng` default.
 */

const LOADERS = {
  es: () => import('../content/faq/es.json'),
  ca: () => import('../content/faq/ca.json'),
  en: () => import('../content/faq/en.json'),
};

export function loadFaqEntries(lang) {
  const load = LOADERS[lang] || LOADERS.en;
  return load().then((module) => module.default);
}
