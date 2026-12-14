import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Notification } from 'hds-react';
import { apiFetch } from '../services/api';

/**
 * The beta notice at the top of `/new`: an information `Notification`, with no close button
 * and no heading of its own, so it sits under the page title without competing with it.
 *
 * It says the general thing to everybody (creating costs nothing for now) and thanks the people
 * this deployment marked as early adopters (`GET /api/v1/hosted/me/creator-grant/`), telling them
 * it is free for as long as the site exists. The thank-you is theirs alone because it is addressed to the people invited
 * in person at the start: another mark, even one that never expires either, gets the general
 * notice. The mark is read without holding the page back: nothing is painted while it loads, and
 * if the read fails the general notice stands, since it is never wrong.
 */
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
  const key = reason === 'EARLY_ADOPTER' ? 'early' : 'general';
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
