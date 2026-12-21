import { Link } from 'react-router';
import ButtonLink from '../../components/ButtonLink';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { collectionPath } from '../../utils/collectionPath';
import front from '../content/landing.json';
import content from '../content/demos.json';
import landings from '../content/landings.json';
import { LandingNews, LandingTop } from './landingParts';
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
  const { lang, prefix } = usePageLang();
  const copy = content[lang];

  useDocumentTitle(copy.title);

  return (
    <div className="landing demos" lang={lang}>
      <p className="landing-beta">{front[lang].beta}</p>

      <div className="landing-hero demos-hero">
        <LandingTop front={front[lang]} prefix={prefix} />
        <div className="landing-col">
          <h1>{copy.heading}</h1>
        </div>
      </div>

      <div className="landing-col demos-content">
        <p className="demos-intro">{copy.intro}</p>

        {content.blocks.map((block) => (
          <section key={block.id} className="demos-block">
            <h2>
              <Link to={landings.pages[block.id].paths[lang]}>{copy.blocks[block.id]}</Link>
            </h2>
            <ul className={`demos-cards${block.groups.length === 4 ? ' demos-cards--four' : ''}`}>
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

        <LandingNews front={front[lang]} />
      </div>
    </div>
  );
}
