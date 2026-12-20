import UnsubscribeButton from '@/components/dashboard/UnsubscribeButton';
import { verifyUnsubToken } from '@/lib/mail/unsub';

export const metadata = { title: 'Unsubscribe', robots: { index: false } };

// Needs a click (not an automatic action) so email link scanners can't unsubscribe people by accident.
export default async function UnsubscribePage({ params }) {
  const { token } = await params;
  const valid = !!verifyUnsubToken(decodeURIComponent(token));
  return (
    <div className="au" style={{ gridTemplateColumns: '1fr' }}>
      <div className="au-f" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div className="au-in" style={{ textAlign: 'center' }}>
          {valid ? (
            <UnsubscribeButton token={decodeURIComponent(token)} />
          ) : (
            <>
              <h1 className="sf">Link <em>invalid.</em></h1>
              <p className="lead">This unsubscribe link isn’t valid. Reply to the email and we’ll remove you manually.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
