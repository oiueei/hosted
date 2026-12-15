import { useTranslation } from 'react-i18next';
import { Link as HdsLink } from 'hds-react';
import PageLayout from '../../components/PageLayout';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import useTheeeme from '../../hooks/useTheeeme';
import { externalFormUrl } from '../../utils/externalForms';
import content from '../content/contributing.json';
import usePageLang from './usePageLang';
import './contributing.css';

/** `**bold**` at the start of a point, the only mark the text carries. */
function Point({ text }) {
  const [, lead, rest] = text.match(/^\*\*(.+?)\*\*(.*)$/s);
  return (
    <li>
      <strong>{lead}</strong>
      {rest}
    </li>
  );
}

/**
 * "Contribute to OIUEEI": who can help and how, in one address per language. A page of this
 * deployment's own, not linked from anywhere but the end of the front page's commitment. Writing
 * to the team is the contact form on Tally, as in the footer.
 */
export default function ContributingPage() {
  const { t } = useTranslation();
  const { lang } = usePageLang();
  const { btnStyle } = useTheeeme();
  const copy = content[lang];
  const isLoggedIn = !!localStorage.getItem('userCode');
  useDocumentTitle(copy.title);

  return (
    <PageLayout
      title={copy.heading}
      backTo={isLoggedIn ? '/' : '/login'}
      backLabel={isLoggedIn ? t('common.home') : t('verify.goToLogin')}
    >
      <div className="measure contributing">
        <p>{copy.intro}</p>
        <h2>{copy.helpHeading}</h2>
        <ul>
          {copy.help.map((text) => (
            <Point key={text} text={text} />
          ))}
        </ul>
        <h2>{copy.codeHeading}</h2>
        <p>{copy.code}</p>
        <h2>{copy.writeHeading}</h2>
        <p>{copy.writeIntro}</p>
        <div className="button-row-wide">
          <HdsLink
            href={externalFormUrl('contact', lang)}
            target="_blank"
            rel="noopener noreferrer"
            useButtonStyles
            style={btnStyle}
            aria-label={`${copy.button}. ${t('common.opensInNewTab')}`}
          >
            {copy.button}
          </HdsLink>
        </div>
      </div>
    </PageLayout>
  );
}
