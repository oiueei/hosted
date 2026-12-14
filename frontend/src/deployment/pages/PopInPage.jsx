import { useTranslation } from 'react-i18next';
import MagicLinkJoinPage from '../../components/MagicLinkJoinPage';
import ButtonLink from '../../components/ButtonLink';
import useTheeeme from '../../hooks/useTheeeme';
import { faqPath } from '../index';
import usePageLang from './usePageLang';

// This deployment's open door has no target — no share token, no collection
// code — which is exactly the case `/auth/join/` refuses to create anything
// for (upstream, an account exists because somebody chose to admit that
// person). The account this page creates instead lands through the `hosted`
// app's own endpoint (`PopInView`, `hosted/views.py`), mounted at the
// historical `/api/v1/auth/pop-in/` path. Posting this form to `/auth/join/`
// — the shared `useJoin`/`MagicLinkJoinPage` default — silently created and
// sent nothing: the unified response looked identical either way.
const POP_IN_ENDPOINT = '/api/v1/auth/pop-in/';

export default function PopInPage() {
  const { t } = useTranslation();
  const { btnSecondaryStyle } = useTheeeme();
  // `/es/popin` and `/ca/popin` say the language themselves.
  const { prefix } = usePageLang();
  return (
    <MagicLinkJoinPage
      ns="popin"
      docTitleKey="titles.popin"
      titleKey="popin.title"
      descriptionKey="popin.description"
      endpoint={POP_IN_ENDPOINT}
      // No "Already have an account?" button under the form: /welcome, where
      // /login now sends strangers, already offers it in the row that closes the
      // page. It is not a dead end for someone who has an account and lands here
      // anyway: typing their address gets them a magic link all the same —
      // `PopInView` does a `get_or_create` and answers byte for byte as it does
      // for a new address — which also joins them to the demo collections, as it
      // does anyone who pops in. `offerSignIn` is the prop `MagicLinkJoinPage`
      // gained for this: the component is core's and identical on both branches.
      offerSignIn={false}
    >
      {/* The FAQ, for the door with the most first-time traffic. `MagicLinkJoinPage`'s
          `children` slot renders it under the form, in the form's own column, so a
          full-width secondary button is as wide as the one above it. */}
      {faqPath && (
        // The page's own address says the language, or leaves it to the reader.
        <ButtonLink to={`${prefix}${faqPath.en}`} fullWidth style={btnSecondaryStyle}>
          {t('popin.faqLink')}
        </ButtonLink>
      )}
    </MagicLinkJoinPage>
  );
}
