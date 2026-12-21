import { Link as HdsLink } from 'hds-react';
import { useTranslation } from 'react-i18next';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { externalFormUrl } from '../../utils/externalForms';
import front from '../content/landing.json';
import content from '../content/contributing.json';
import { LandingNews, LandingTop } from './landingParts';
import usePageLang from './usePageLang';
import './landing.css';

/**
 * "Contribute to OIUEEI": who can help and how, in one address per language. It is built
 * from the landings' own pieces (top, title, cards, `landing.css`), and no page links to it
 * but the end of the front page's commitment. Writing to the team is the contact form on
 * Tally, as in the footer.
 */
export default function ContributingPage() {
  const { t } = useTranslation();
  const { lang, prefix } = usePageLang();
  const copy = content[lang];
  useDocumentTitle(copy.title);

  return (
    <div className="landing" lang={lang}>
      <p className="landing-beta">{front[lang].beta}</p>

      <div className="landing-hero">
        <LandingTop front={front[lang]} prefix={prefix} />
        <div className="landing-col kind-title">
          <h1>{copy.heading}</h1>
          <p className="kind-intro">{copy.intro}</p>
        </div>
      </div>

      <div className="landing-col landing-content kind-content contributing-content">
        <section>
          <h2 className="landing-lead">{copy.helpHeading}</h2>
          <ul className="landing-cards kind-cards kind-cards--contributing">
            {copy.help.map((point) => (
              <li key={point} className="landing-card">
                <p>{point}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="contributing-text">
          <h2>{copy.codeHeading}</h2>
          <p>{copy.code}</p>
        </section>

        <section className="contributing-text">
          <h2>{copy.writeHeading}</h2>
          <p>{copy.writeIntro}</p>
          <HdsLink
            href={externalFormUrl('contact', lang)}
            target="_blank"
            rel="noopener noreferrer"
            useButtonStyles
            className="landing-btn landing-btn--primary contributing-btn"
            aria-label={`${copy.button}. ${t('common.opensInNewTab')}`}
          >
            {copy.button}
          </HdsLink>
        </section>

        <LandingNews front={front[lang]} />
      </div>
    </div>
  );
}
