import { useLocation } from 'react-router';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import front from '../content/landing.json';
import content from '../content/landings.json';
import { LandingQuestions, LandingTop } from './landingParts';
import usePageLang from './usePageLang';
import './landing.css';

/** The landing an address belongs to, whatever its case or its final `/`, with its id. */
function pageAt(pathname) {
  const path = pathname.toLowerCase().replace(/\/+$/, '');
  const [id, page] = Object.entries(content.pages).find(([, candidate]) =>
    Object.values(candidate.paths).includes(path)
  );
  return { id, page };
}

/**
 * The page of one kind of group, or of a few: what a search for it lands on.
 *
 * One page for all of them; which one, and its words, come from the address and
 * `content/landings.json`, which the server reads too. The language is the address's,
 * as on the front page. The top and the questions are the front page's own, and a
 * question marked `front` is read from there.
 */
export default function KindLandingPage() {
  const { pathname } = useLocation();
  const { lang, prefix } = usePageLang();
  const { id, page } = pageAt(pathname);
  const copy = page[lang];
  const common = content.common[lang];
  const questions = copy.questions.map((question) =>
    question.front ? front[lang].questions.find((q) => q.id === question.front) : question
  );

  useDocumentTitle(copy.title);

  return (
    <div className="landing" lang={lang}>
      <p className="landing-beta">{front[lang].beta}</p>

      <div className="landing-hero">
        <LandingTop front={front[lang]} prefix={prefix} />
        <div className="landing-col kind-title">
          <h1>{copy.h1}</h1>
          {copy.intro && <p className="kind-intro">{copy.intro}</p>}
        </div>
      </div>

      <div className="landing-col landing-content kind-content">
        <section>
          <h2 className="landing-lead">{copy.h2}</h2>
          <ul className={`landing-cards kind-cards kind-cards--${id}`}>
            {copy.cards.map((card) => (
              <li key={card} className="landing-card">
                <p>{card}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Screens of this kind of group, when there are some, go here. */}

        <section className="kind-common">
          <h2>{common.heading}</h2>
          <ul>
            {common.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <LandingQuestions
          front={front[lang]}
          heading={copy.questionsHeading}
          more={copy.more}
          questions={questions}
          lang={lang}
          prefix={prefix}
        />
      </div>
    </div>
  );
}
