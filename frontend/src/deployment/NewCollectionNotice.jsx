import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Notification } from 'hds-react';
import { apiFetch } from '../services/api';

/**
 * The beta notice at the top of `/new`: an information `Notification`, with no close button
 * and no heading of its own, so it sits under the page title without competing with it.
 *
 * It says the general thing to everybody (creating costs nothing for now) and something else to
 * the people this deployment marked as early adopters or as founding accounts, whose mark
 * (`GET /api/v1/hosted/me/creator-grant/`) says it is free for ever. The mark is read without
 * holding the page back: nothing is painted while it loads, and if the read fails the general
 * notice stands, since it is never wrong. Any other reason gets the general notice too.
 */
// The marks that are free for ever, and whose people read the thank-you.
const FREE_FOR_EVER = ['EARLY_ADOPTER', 'FOUNDING'];

export default function NewCollectionNotice() {
  const { t } = useTranslation();
  // undefined while loading, then the reason ('' when there is none or the read failed).
  const [reason, setReason] = useState(undefined);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let found = '';
      try {
        const res = await apiFetch('/api/v1/hosted/me/creator-grant/');
        if (res.ok) found = (await res.json())?.reason || '';
      } catch {
        found = '';
      }
      if (!cancelled) setReason(found);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (reason === undefined) return null;
  const key = FREE_FOR_EVER.includes(reason) ? 'early' : 'general';
  return (
    <Notification
      label={t(`newCollectionNotice.${key}Label`)}
      type="info"
      style={{ marginBottom: 'var(--spacing-m)' }}
    >
      {t(`newCollectionNotice.${key}`)}
    </Notification>
  );
}
