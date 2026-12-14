import { Koros } from 'hds-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import AccountMenu from '../../components/AccountMenu';
import BackLink from '../../components/BackLink';
import ButtonLink from '../../components/ButtonLink';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { collectionPath } from '../../utils/collectionPath';
import content from '../content/demos.json';
import landings from '../content/landings.json';
import usePageLang from './usePageLang';
import './landing.css';
import './demos.css';

/**
 * The example groups, at `/demos`, `/es/demos` and `/ca/demos`.
 *
 * Which groups, of which kind and in which block is in `content/demos.json`, with the
 * words for each language, and the server reads the same file. Each card is linked to its
 * group; one the file marked as not open would lead to the open door instead, which joins
 * whoever comes in to it.
 */
export default function DemosPage() {
  const { t } = useTranslation();
  const { lang, prefix } = usePageLang();
  const copy = content[lang];
  const signedIn = !!localStorage.getItem('userCode');

  useDocumentTitle(copy.title);

  return (
    <div className="landing demos" lang={lang}>
      <div className="demos-hero">
        <div className="landing-col demos-top">
          {signedIn ? (
            <BackLink to="/" label={t('common.home')} />
          ) : (
            <BackLink to="/login" label={t('verify.goToLogin')} />
          )}
          <AccountMenu />
        </div>
        <div className="landing-col">
          <h1>{copy.heading}</h1>
        </div>
        <Koros className="landing-koro" type="basic" style={{ fill: '#fff' }} />
      </div>

      <div className="landing-col demos-content">
        <p>{copy.intro}</p>

        {content.blocks.map((block) => (
          <section key={block.id} className="demos-block">
            <h2>
              <Link to={landings.pages[block.id].paths[lang]}>
                {copy.blocks[block.id]} <span aria-hidden="true">→</span>
              </Link>
            </h2>
            <ul className="demos-cards">
              {block.groups.map(({ code, kind, open }) => {
                const card = copy.cards[code];
                const titleId = `demo-${code}`;
                return (
                  <li key={code} className="demos-card">
                    <h3 id={titleId}>{card.title}</h3>
                    <p>{card.try}</p>
                    <ButtonLink
                      to={open ? collectionPath(code, kind) : `${prefix}/popin`}
                      fullWidth
                      className="landing-btn landing-btn--primary"
                      aria-describedby={titleId}
                    >
                      {card.verb} <span aria-hidden="true">→</span>
                    </ButtonLink>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
