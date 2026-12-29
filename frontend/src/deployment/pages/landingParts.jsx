import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Link as HdsLink } from 'hds-react';
import ButtonLink from '../../components/ButtonLink';
import { externalFormUrl } from '../../utils/externalForms';

/**
 * What the front page and the landing of each kind of group share: the beta notice and
 * the three doors at the top, and the questions that close them. `front` is the front
 * page's copy in the language on screen (`content/landing.json`), and `prefix` what keeps a
 * link in the language of the address (see `usePageLang`).
 */
export function LandingTop({ front, prefix }) {
  return (
    <div className="landing-top">
      <span className="landing-logo" role="img" aria-label="OIUEEI" />
      <div className="landing-top-buttons">
        <ButtonLink to="/login" className="landing-btn landing-btn--secondary">
          {front.buttons.login} <span aria-hidden="true">→</span>
        </ButtonLink>
        <ButtonLink to={`${prefix}/demos`} className="landing-btn landing-btn--secondary">
          {front.buttons.examples} <span aria-hidden="true">→</span>
        </ButtonLink>
        <ButtonLink to={`${prefix}/popin`} className="landing-btn landing-btn--primary">
          {front.buttons.try} <span aria-hidden="true">→</span>
        </ButtonLink>
      </div>
    </div>
  );
}

/**
 * The questions that close a page, with the first one open, and where the rest are. A page
 * that does not ask three of them names its own `heading`, and one whose questions are not all
 * in the help page says its own `more` line under them.
 */
export function LandingQuestions({
  front,
  heading = front.questionsHeading,
  more = front.more,
  questions,
  lang,
  prefix,
}) {
  const { t } = useTranslation();
  const contact = externalFormUrl('contact', lang);

  return (
    <section>
      <h2>{heading}</h2>
      {/* Native details: the answers are always in the page, so Ctrl+F finds
          them, and the browser keeps what is open. */}
      <div className="landing-faq">
        {questions.map((question, i) => (
          <details key={question.id} open={i === 0}>
            <summary>
              <h3>{question.q}</h3>
            </summary>
            <p>
              {question.a.replaceAll('**', '')}
              {question.link && (
                <>
                  {' '}
                  <Link to={question.link.to}>
                    {question.link.label} <span aria-hidden="true">→</span>
                  </Link>
                </>
              )}
            </p>
          </details>
        ))}
      </div>
      <p className="landing-prose">
        {more.before}
        <Link to={`${prefix}/faq`}>{more.faq}</Link>
        {more.between}
        {contact ? (
          <a
            href={contact}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${more.write}. ${t('common.opensInNewTab')}`}
          >
            {more.write}
          </a>
        ) : (
          <Link to="/contact">{more.write}</Link>
        )}
        {more.after}
      </p>
    </section>
  );
}

/**
 * The block that closes the front page, Contribute, the examples and the help page: the list
 * of news, whose address is typed in a form on another service, so it opens in a new tab.
 * `front` is the front page's copy in the language on screen.
 */
export function LandingNews({ front }) {
  const { t } = useTranslation();
  const { news } = front;

  return (
    <section className="landing-news" aria-labelledby="landing-news-heading">
      <h2 id="landing-news-heading">{news.heading}</h2>
      <p>{news.text}</p>
      <HdsLink
        href={news.form}
        target="_blank"
        rel="noopener noreferrer"
        useButtonStyles
        className="landing-btn landing-btn--primary landing-news-btn"
        aria-label={`${news.button}. ${t('common.opensInNewTab')}`}
      >
        {news.button} <span aria-hidden="true">→</span>
      </HdsLink>
    </section>
  );
}
