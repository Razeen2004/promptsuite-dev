import InterestForm from '@/components/dashboard/InterestForm';
import { verifyInterestToken } from '@/lib/mail/unsub';

export const metadata = { title: 'Free outline', robots: { index: false } };

// Needs a click to confirm, so email link scanners don't show up as interested people.
export default async function InterestedPage({ params }) {
  const token = decodeURIComponent((await params).token);
  return (
    <div className="au" style={{ gridTemplateColumns: '1fr' }}>
      <div className="au-f" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div className="au-in" style={{ textAlign: 'center' }}>
          {verifyInterestToken(token) ? <InterestForm token={token} /> : (
            <>
              <h1 className="sf">Link <em>invalid.</em></h1>
              <p className="lead">This link isn’t valid. Just reply to the email instead.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
