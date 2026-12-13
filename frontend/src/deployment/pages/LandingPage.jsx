import { useEffect, useState } from 'react';
import { Button, IconPlaybackPause, IconPlaybackPlay, Koros } from 'hds-react';
import { Link, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import ButtonLink from '../../components/ButtonLink';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { externalFormUrl } from '../../utils/externalForms';
import content from '../content/landing.json';
import founderPhoto from '../assets/carlos-alberto.jpg';
import screens from '../assets/landing-screens.jpg';
import './landing.css';

/** The addresses that fix the language of the page; `/` and `/about` follow the reader's. */
const ADDRESS_LANG = { '/es': 'es', '/ca': 'ca' };

/** The language of the copy for the one the app is in (eu and gl fall back to es, as there). */
function copyLang(language) {
  const base = String(language || 'en').split('-')[0];
  if (content[base]) return base;
  return base === 'eu' || base === 'gl' ? 'es' : 'en';
}

const ROTATION_MS = 3000;

const reducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

/**
 * The title, whose middle line goes through the six kinds of group.
 *
 * The `<h1>` reads as one stable sentence (the first phrase, `sr-only`): the rotating
 * ones are hidden from assistive technology and never announced. All six sit in one grid
 * cell, so the line keeps the height of the longest one of the language on screen and
 * nothing below moves. Paused, they are all shown, one under another; a reader who asked
 * for less motion starts there.
 */
function RotatingTitle({ copy }) {
  const [paused, setPaused] = useState(reducedMotion);
  const [current, setCurrent] = useState(0);
  const count = copy.phrases.length;

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => setCurrent((i) => (i + 1) % count), ROTATION_MS);
    return () => clearInterval(timer);
  }, [paused, count]);

  return (
    <div className="landing-col landing-title-wrap">
      <h1 id="landing-title" className={`landing-title${paused ? ' is-paused' : ''}`}>
        {copy.h1.lead} <span className="sr-only">{copy.phrases[0]}</span>{' '}
        <span className="landing-rotator" aria-hidden="true">
          {copy.phrases.map((phrase, i) => (
            <span key={phrase} className={`landing-phrase${i === current ? ' is-current' : ''}`}>
              {phrase}
            </span>
          ))}
        </span>{' '}
        {copy.h1.tail}
      </h1>
      <Button
        variant="supplementary"
        className="landing-pause"
        iconStart={
          paused ? (
            <IconPlaybackPlay aria-hidden="true" />
          ) : (
            <IconPlaybackPause aria-hidden="true" />
          )
        }
        aria-controls="landing-title"
        aria-pressed={paused}
        onClick={() => setPaused((was) => !was)}
      >
        {paused ? copy.play : copy.pause}
      </Button>
    </div>
  );
}

/**
 * The front page: what a visitor finds at `/`, at `/es` and `/ca`, and anyone at `/about`.
 *
 * Its copy is in `content/landing.json`, one file per deployment page that the server can
 * read too, and is picked by the language of the address (or the app's) without waiting
 * for that language's chunk. Everything in `landing.css` hangs from `.landing`, so the
 * page adds no style to the app.
 */
export default function LandingPage() {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const addressLang = ADDRESS_LANG[pathname.replace(/\/+$/, '').toLowerCase()];
  const lang = addressLang ?? copyLang(i18n.language);
  const copy = content[lang];
  const contact = externalFormUrl('contact', lang);

  useDocumentTitle(copy.title);

  // The address says the language; the rest of the app (the footer, and whatever the
  // reader opens next) follows it, and keeps it, as if they had chosen it.
  useEffect(() => {
    if (addressLang && i18n.language !== addressLang) i18n.changeLanguage(addressLang);
  }, [addressLang, i18n, i18n.language]);

  return (
    <div className="landing" lang={lang}>
      <p className="landing-beta">{copy.beta}</p>

      <div className="landing-hero">
        <div className="landing-col landing-top">
          <span className="landing-logo" role="img" aria-label="OIUEEI" />
          <div className="landing-top-buttons">
            <ButtonLink to="/login" className="landing-btn landing-btn--secondary">
              {copy.buttons.login}
            </ButtonLink>
            <ButtonLink to="/welcome" className="landing-btn landing-btn--secondary">
              {copy.buttons.examples}
            </ButtonLink>
            <ButtonLink to="/popin" className="landing-btn landing-btn--primary">
              {copy.buttons.try}
            </ButtonLink>
          </div>
        </div>
        <RotatingTitle copy={copy} />
        <div className="landing-col">
          <img
            className="landing-screens"
            src={screens}
            alt={copy.screensAlt}
            width="1400"
            height="1050"
          />
        </div>
        <Koros className="landing-koro" type="basic" style={{ fill: '#fff' }} />
      </div>

      <div className="landing-col landing-content">
        <section>
          <h2>{copy.waysHeading}</h2>
          <ul className="landing-cards">
            {copy.ways.map((way) => (
              <li key={way.kind} className="landing-card">
                <h3>{way.title}</h3>
                <p>{way.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>{copy.commitmentHeading}</h2>
          <p className="landing-prose">{copy.commitment}</p>
        </section>

        <section>
          <h2>{copy.howHeading}</h2>
          <p className="landing-prose">{copy.how}</p>
        </section>

        <section>
          <h2>{copy.questionsHeading}</h2>
          {/* Native details: the answers are always in the page, so Ctrl+F finds
              them, and the browser keeps what is open. */}
          <div className="landing-faq">
            {copy.questions.map((question, i) => (
              <details key={question.id} open={i === 0}>
                <summary>
                  <h3>{question.q}</h3>
                </summary>
                <p>
                  {question.a}
                  {question.link && (
                    <>
                      {' '}
                      <Link to={question.link.to}>{question.link.label} →</Link>
                    </>
                  )}
                </p>
              </details>
            ))}
          </div>
          <p className="landing-prose">
            {copy.more.before}
            <Link to="/faq">{copy.more.faq}</Link>
            {copy.more.between}
            {contact ? (
              <a
                href={contact}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${copy.more.write}. ${t('common.opensInNewTab')}`}
              >
                {copy.more.write}
              </a>
            ) : (
              <Link to="/contact">{copy.more.write}</Link>
            )}
            {copy.more.after}
          </p>
        </section>

        <section className="landing-founder">
          <div className="landing-founder-text">
            <h2>{copy.founder.heading}</h2>
            {copy.founder.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <p className="landing-founder-closing">{copy.founder.closing}</p>
            <p>{copy.founder.signature}</p>
          </div>
          <img
            className="landing-founder-photo"
            src={founderPhoto}
            alt={copy.founder.photoAlt}
            width="200"
            height="200"
          />
        </section>
      </div>
    </div>
  );
}
