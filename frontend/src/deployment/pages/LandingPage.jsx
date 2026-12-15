import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Button, Link as HdsLink, IconPlaybackPause, IconPlaybackPlay, Koros } from 'hds-react';
import ButtonLink from '../../components/ButtonLink';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import content from '../content/landing.json';
import landings from '../content/landings.json';
import contributing from '../content/contributing.json';
import founderPhoto from '../assets/carlos-alberto.jpg';
import screensCa from '../assets/landing-screens-ca.webp';
import screensCa2x from '../assets/landing-screens-ca@2x.webp';
import screensEn from '../assets/landing-screens-en.webp';
import screensEn2x from '../assets/landing-screens-en@2x.webp';
import screensEs from '../assets/landing-screens-es.webp';
import screensEs2x from '../assets/landing-screens-es@2x.webp';
import { LandingQuestions, LandingTop } from './landingParts';
import usePageLang from './usePageLang';
import './landing.css';

const ROTATION_MS = 3000;

// The app's own screens, one picture per language, at one and two pixels per CSS pixel.
// The height is the 1x file's, so nothing moves while it loads.
const SCREENS = {
  en: { x1: screensEn, x2: screensEn2x, height: 576 },
  es: { x1: screensEs, x2: screensEs2x, height: 587 },
  ca: { x1: screensCa, x2: screensCa2x, height: 587 },
};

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
  const { t } = useTranslation();
  const { lang, prefix } = usePageLang();
  const copy = content[lang];

  useDocumentTitle(copy.title);

  return (
    <div className="landing" lang={lang}>
      <p className="landing-beta">{copy.beta}</p>

      <div className="landing-hero">
        <LandingTop front={copy} prefix={prefix} />
        <RotatingTitle copy={copy} />
        <div className="landing-col">
          <img
            className="landing-screens"
            src={SCREENS[lang].x1}
            srcSet={`${SCREENS[lang].x1} 1x, ${SCREENS[lang].x2} 2x`}
            alt={copy.screensAlt}
            width="848"
            height={SCREENS[lang].height}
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
          <p className="landing-prose">
            {copy.commitment} <Link to={contributing.paths[lang]}>{contributing[lang].link} →</Link>
          </p>
        </section>

        <section>
          <h2>{copy.howHeading}</h2>
          <p className="landing-prose">{copy.how}</p>
        </section>

        <section>
          <h2>{copy.detailHeading}</h2>
          <ul className="landing-cards landing-detail">
            {copy.details.map((detail) => (
              <li key={detail.id} className="landing-card">
                <p>{detail.text}</p>
                <ButtonLink
                  to={landings.pages[detail.id].paths[lang]}
                  fullWidth
                  className="landing-btn landing-btn--primary"
                >
                  {detail.button} <span aria-hidden="true">→</span>
                </ButtonLink>
              </li>
            ))}
          </ul>
        </section>

        <LandingQuestions front={copy} questions={copy.questions} lang={lang} prefix={prefix} />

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

        <section className="landing-news" aria-labelledby="landing-news-heading">
          <h2 id="landing-news-heading">{copy.news.heading}</h2>
          <p>{copy.news.text}</p>
          {/* The address is typed in a form on another service, so it opens in a new tab. */}
          <HdsLink
            href={copy.news.form}
            target="_blank"
            rel="noopener noreferrer"
            useButtonStyles
            className="landing-btn landing-btn--primary landing-news-btn"
            aria-label={`${copy.news.button}. ${t('common.opensInNewTab')}`}
          >
            {copy.news.button}
          </HdsLink>
        </section>
      </div>
    </div>
  );
}
