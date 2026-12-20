import Link from 'next/link';
import { requireUser } from '@/lib/auth/session';
import { query } from '@/lib/db';
import { buildEmail, pickIssues, comboLabel, SAMPLE_LEAD } from '@/lib/mail/templates';
import { comboKey } from '@/lib/leads/classify';

export const metadata = { title: 'Templates' };
export const dynamic = 'force-dynamic';

export default async function TemplatesPage({ searchParams }) {
  await requireUser();
  const sp = await searchParams;
  const { rows } = await query("select issues from leads where status = 'new' and email is not null");
  const counts = {};
  for (const r of rows) { const k = comboKey(pickIssues(r.issues)); counts[k] = (counts[k] || 0) + 1; }
  const keys = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  const key = keys.includes(sp.k) ? sp.k : keys[0];

  let mail = null;
  if (key) {
    mail = buildEmail({
      lead: SAMPLE_LEAD(key === 'general' ? [] : key.split('+')),
      mailbox: { address: 'hello@example.com', display_name: 'Razeen' },
      unsubUrl: '#', address: process.env.MAIL_ADDRESS || 'Your business mailing address',
    });
  }

  return (
    <div className="vw" style={{ display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'flex-start' }}>
      <div style={{ flex: '0 0 270px', width: 270, maxWidth: '100%', display: 'grid', gap: 12 }}>
        <div className="mo">One email per issue combination</div>
        {keys.length === 0 && <p className="sub">Import leads to see which combinations you have.</p>}
        {keys.map((k) => (
          <Link key={k} href={`/dashboard/templates?k=${encodeURIComponent(k)}`} style={{ border: `1px solid ${k === key ? 'rgba(188,165,245,.55)' : '#24242D'}`, background: k === key ? '#19191F' : '#121216', borderRadius: 12, padding: 16, display: 'grid', gap: 4 }}>
            <b style={{ fontWeight: 500 }}>{comboLabel(k)}</b>
            <span className="sub">{counts[k]} lead{counts[k] === 1 ? '' : 's'} ready</span>
          </Link>
        ))}
      </div>

      <div style={{ flex: '1 1 420px', minWidth: 0, display: 'grid', gap: 14 }}>
        {mail ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}><div className="mo">Live preview</div><span className="tg">Plays in Apple Mail, iOS and most apps</span></div>
            <div className="cd" style={{ padding: '14px 18px' }}><div className="mo" style={{ fontSize: 10 }}>Subject</div><div style={{ marginTop: 4 }}>{mail.subject}</div></div>
            <iframe title="Email preview" srcDoc={mail.html} sandbox="" style={{ width: '100%', height: 880, border: '1px solid #24242D', borderRadius: 16, background: '#09090B' }} />
            <p style={{ margin: 0, color: '#6f6d79', fontSize: 12.5, maxWidth: 560 }}>Gmail and Outlook strip CSS animation, so those inboxes show the same email without movement. Each lead’s name, website and issues are filled in automatically. The sample here uses made-up details.</p>
          </>
        ) : <div className="cd">No leads ready, so there’s nothing to preview.</div>}
      </div>
    </div>
  );
}
