import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Button, IconPlaybackNext, IconPlaybackPause, IconPlaybackPlay } from 'hds-react';
import ButtonLink from '../../components/ButtonLink';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import content from '../content/landing.json';
import landings from '../content/landings.json';
import contributing from '../content/contributing.json';
import founderPhoto from '../assets/carlos-alberto.jpg';
import { LandingNews, LandingQuestions, LandingTop } from './landingParts';
import usePageLang from './usePageLang';
import './landing.css';

const ROTATION_MS = 3000;

// The mockups of the six kinds of group, as `{kind}-{lang}.webp` and, at two pixels per CSS
// pixel, `{kind}-{lang}@2x.webp`: 976 by 856 CSS pixels, so nothing moves while one loads.
const MOCKUP_FILES = import.meta.glob('../assets/mockups/*.webp', {
  eager: true,
  import: 'default',
});
const MOCKUP_SIZE = { width: 976, height: 856 };

// The menus with their thirteen options marked A to M, as `az-{lang}.webp` and `az-{lang}@2x.webp`.
// The three come out at one scale, a third of their sources (the one of the block in Figma): the
// same height and, because the menus are longer in Spanish and Catalan, a width each. The size
// is declared so the page does not move while one loads.
const AZ_FILES = import.meta.glob('../assets/az/*.webp', { eager: true, import: 'default' });
const AZ_SIZE = {
  es: { width: 1062, height: 470 },
  en: { width: 958, height: 470 },
  ca: { width: 1069, height: 470 },
};
const azUrl = (lang, suffix = '') => AZ_FILES[`../assets/az/az-${lang}${suffix}.webp`];
const mockupUrl = (kind, lang, suffix = '') =>
  MOCKUP_FILES[`../assets/mockups/${kind}-${lang}${suffix}.webp`];

// The kind of group each phrase of `phrases` (content/landing.json) talks about, in the order
// of that list: the phrase and the mockup on screen are always the same index of both. If
// the phrases are reordered, this list is reordered with them.
const PHRASE_KINDS = ['library', 'stall', 'shed', 'studio', 'pool', 'swap'];

const reducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

/**
 * The title, whose last line goes through the six kinds of group, and the mockup of the
 * one it names.
 *
 * The `<h1>` reads as one stable sentence (the lead and the first phrase, `sr-only`): the
 * rotating phrases are hidden from assistive technology and never announced by the turning
 * itself. All six sit in one grid cell, so the line keeps the height of the longest one of
 * the language on screen and nothing below moves. Rolling, the only button is Pause; paused,
 * there is one phrase with its mockup, and the buttons are Next (one step on, still paused)
 * and Play. Going on by hand is announced, in a polite live region, with the new phrase. A
 * reader who asked for less motion starts paused.
 *
 * Only the mockup on screen has a `src`; the next one is fetched when the current one
 * appears, so it is there before its turn.
 */
function RotatingHero({ copy, lang }) {
  const [paused, setPaused] = useState(reducedMotion);
  const [current, setCurrent] = useState(0);
  const [announced, setAnnounced] = useState('');
  const nextButton = useRef(null);
  const pauseButton = useRef(null);
  // Where the focus goes once the buttons have changed: the one that was pressed is gone.
  const focusAfter = useRef(null);
  const count = copy.phrases.length;

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => setCurrent((i) => (i + 1) % count), ROTATION_MS);
    return () => clearInterval(timer);
  }, [paused, count]);

  useEffect(() => {
    const following = PHRASE_KINDS[(current + 1) % count];
    const image = new Image();
    image.srcset = `${mockupUrl(following, lang)} 1x, ${mockupUrl(following, lang, '@2x')} 2x`;
    image.src = mockupUrl(following, lang);
  }, [current, count, lang]);

  useEffect(() => {
    const target = focusAfter.current;
    focusAfter.current = null;
    (target === 'next' ? nextButton : target === 'pause' ? pauseButton : null)?.current?.focus();
  }, [paused]);

  const pause = () => {
    focusAfter.current = 'next';
    setPaused(true);
  };
  const play = () => {
    focusAfter.current = 'pause';
    setAnnounced('');
    setPaused(false);
  };
  const next = () => {
    const following = (current + 1) % count;
    setCurrent(following);
    setAnnounced(copy.phrases[following]);
  };

  const kind = PHRASE_KINDS[current];

  return (
    <>
      <div className="landing-col landing-title-wrap">
        <h1 id="landing-title" className="landing-title">
          {copy.h1.lead} <span className="sr-only">{copy.phrases[0]}</span>{' '}
          <span className="landing-rotator" aria-hidden="true">
            {copy.phrases.map((phrase, i) => (
              <span key={phrase} className={`landing-phrase${i === current ? ' is-current' : ''}`}>
                {phrase}
              </span>
            ))}
          </span>
        </h1>
        <div className="sr-only" aria-live="polite">
          {announced}
        </div>
      </div>
      <div className="landing-col">
        <img
          className="landing-screens"
          src={mockupUrl(kind, lang)}
          srcSet={`${mockupUrl(kind, lang)} 1x, ${mockupUrl(kind, lang, '@2x')} 2x`}
          alt={copy.mockups[kind]}
          width={MOCKUP_SIZE.width}
          height={MOCKUP_SIZE.height}
        />
        <div className="landing-controls">
          {paused ? (
            <>
              <Button
                ref={nextButton}
                variant="supplementary"
                className="landing-pause"
                iconStart={<IconPlaybackNext aria-hidden="true" />}
                onClick={next}
              >
                {copy.next}
              </Button>
              <Button
                variant="supplementary"
                className="landing-pause"
                iconStart={<IconPlaybackPlay aria-hidden="true" />}
                onClick={play}
              >
                {copy.play}
              </Button>
            </>
          ) : (
            <Button
              ref={pauseButton}
              variant="supplementary"
              className="landing-pause"
              iconStart={<IconPlaybackPause aria-hidden="true" />}
              onClick={pause}
            >
              {copy.pause}
            </Button>
          )}
        </div>
      </div>
    </>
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
  const { lang, prefix } = usePageLang();
  const copy = content[lang];

  useDocumentTitle(copy.title);

  return (
    <div className="landing" lang={lang}>
      <p className="landing-beta">{copy.beta}</p>

      <div className="landing-hero">
        <LandingTop front={copy} prefix={prefix} />
        <RotatingHero copy={copy} lang={lang} />
      </div>

      <div className="landing-col landing-content">
        <section>
          <h2>{copy.waysHeading}</h2>
          <ul className="landing-cards landing-cards--ways">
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
            {copy.commitment}{' '}
            <Link to={contributing.paths[lang]}>
              {contributing[lang].link} <span aria-hidden="true">→</span>
            </Link>
          </p>
        </section>

        <section>
          <h2>{copy.howHeading}</h2>
          <p className="landing-prose">{copy.how}</p>
        </section>

        <section className="landing-control">
          <h2>{copy.control.heading}</h2>
          <img
            className="landing-control-image"
            src={azUrl(lang)}
            srcSet={`${azUrl(lang)} 1x, ${azUrl(lang, '@2x')} 2x`}
            alt={copy.control.alt}
            width={AZ_SIZE[lang].width}
            height={AZ_SIZE[lang].height}
            loading="lazy"
          />
          <ul className="landing-control-list">
            {copy.control.items.map((item) => (
              <li key={item.letter}>
                <strong>{item.letter}:</strong> {item.text}
              </li>
            ))}
          </ul>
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
            <p className="landing-founder-closing">
              <strong>{copy.founder.closing}</strong>
              <br />
              {copy.founder.signature}
            </p>
          </div>
          <img
            className="landing-founder-photo"
            src={founderPhoto}
            alt={copy.founder.photoAlt}
            width="200"
            height="200"
          />
        </section>

        <LandingNews front={copy} />
      </div>
    </div>
  );
}
