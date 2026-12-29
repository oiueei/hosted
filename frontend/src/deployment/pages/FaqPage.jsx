import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import MarkdownText from '../../components/MarkdownText';
import { loadFaqEntries } from '../faq';
import front from '../content/landing.json';
import { LandingNews, LandingTop } from './landingParts';
import usePageLang from './usePageLang';
import './landing.css';
import './faq.css';

/**
 * The help page (`/faq`) — what this service costs, who runs it, what state it
 * is in, and how the everyday things work.
 *
 * It belongs to this deployment rather than to the product, which is why it
 * lives here: half the answers are one operator's commitments, and a
 * self-hoster copying them would be publishing claims that are not theirs.
 *
 * One row per question, opened and closed by the browser: native `<details>` and
 * `<summary>`, with no state here. A recorded exception to using HDS's `Accordion`
 * (DESIGN §1): that one hides what is closed with `display: none`, so the browser's
 * own search cannot find it, where a closed `<details>` keeps its text in the page.
 * Each question keeps its `id`, so `/faq#precio` opens that answer, goes to it and leaves the
 * focus on it.
 */
export default function FaqPage() {
  const { t } = useTranslation();
  const { lang, prefix } = usePageLang();
  const { hash } = useLocation();
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    document.title = t('titles.faqPage');
  }, [t]);

  useEffect(() => {
    let cancelled = false;
    loadFaqEntries(lang).then((loaded) => {
      if (!cancelled) setEntries(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  // The browser cannot honour `/faq#precio` on its own here: the route is lazy
  // and the answers arrive a tick after that, so when the hash is read the
  // element it names does not exist yet. Anchors that only work on a reload are
  // worse than no anchors — the whole point is pasting one into a chat.
  useEffect(() => {
    if (!hash || entries.length === 0) return;
    const row = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!row) return;
    row.open = true;
    row.scrollIntoView();
    // The focus too, or a screen reader starts at the top of the page. It also keeps the
    // question from being taken to the title when the reader arrives from another page
    // (`RouteFocusReset` leaves alone a focus that has been placed).
    row.querySelector('summary')?.focus({ preventScroll: true });
  }, [hash, entries]);

  return (
    <div className="landing" lang={lang}>
      <p className="landing-beta">{front[lang].beta}</p>

      <div className="landing-hero">
        <LandingTop front={front[lang]} prefix={prefix} />
        <div className="landing-col kind-title">
          <h1>{t('faqPage.pageTitle')}</h1>
        </div>
      </div>

      <div className="landing-col landing-content kind-content">
        <div className="faq-list">
          {entries.map(({ id, q, a, link }, index) => (
            // With no question named in the address, the first one is open.
            <details key={id} id={id} open={!hash && index === 0}>
              <summary>
                <h2>{q}</h2>
              </summary>
              <div className="faq-answer">
                <MarkdownText text={a} headingBase={2} />
                {/* Rendered here and not as a Markdown link on purpose:
                  `MarkdownText` gives every anchor target="_blank", which is right
                  for an outside link and wrong for /legal. That component is
                  shared with upstream, so this deployment does not get to change it. */}
                {link && (
                  <>
                    {' '}
                    <p className="faq-answer-link">
                      {/* The open door has an address per language; /legal has one only. */}
                      <Link to={link.to === '/popin' ? `${prefix}${link.to}` : link.to}>
                        {link.label} <span aria-hidden="true">→</span>
                      </Link>
                    </p>
                  </>
                )}
              </div>
            </details>
          ))}
        </div>

        <LandingNews front={front[lang]} />
      </div>
    </div>
  );
}
