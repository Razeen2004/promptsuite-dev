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
    <div className="vw tpl">
      <div className="tpl-l scr">
        <div className="mo">One email per issue combination</div>
        {keys.length === 0 && <p className="sub">Import leads to see which combinations you have.</p>}
        {keys.map((k) => (
          <Link key={k} href={`/dashboard/templates?k=${encodeURIComponent(k)}`} style={{ border: `1px solid ${k === key ? 'rgba(188,165,245,.55)' : '#24242D'}`, background: k === key ? '#19191F' : '#121216', borderRadius: 10, padding: '10px 14px', display: 'grid', gap: 2 }}>
            <b style={{ fontWeight: 500 }}>{comboLabel(k)}</b>
            <span className="sub">{counts[k]} lead{counts[k] === 1 ? '' : 's'} ready</span>
          </Link>
        ))}
      </div>

      <div className="tpl-r">
        {mail ? (
          <>
            <div className="cd" style={{ padding: '10px 16px' }}><div className="mo" style={{ fontSize: 10 }}>Subject</div><div style={{ marginTop: 2 }}>{mail.subject}</div></div>
            <iframe title="Email preview" srcDoc={mail.html} sandbox="allow-same-origin" />
            <p className="sub" style={{ margin: 0 }}>Sample details shown; each lead’s own are filled in. Gmail and Outlook show the email without movement.</p>
          </>
        ) : <div className="cd">No leads ready, so there’s nothing to preview.</div>}
      </div>
    </div>
  );
}
