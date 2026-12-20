import { query } from '@/lib/db';
import { getUser } from '@/lib/auth/session';
import { ISSUES, ISSUE_LABEL } from '@/lib/leads/classify';
import LeadImport from '@/components/dashboard/LeadImport';
import Link from 'next/link';

export const metadata = { title: 'Contacts & CRM' };
export const dynamic = 'force-dynamic';

const cols = 'minmax(0,1.3fr) minmax(0,1.5fr) minmax(0,1.2fr) 110px 90px';
const STATUSES = [['all', 'All'], ['new', 'Ready'], ['sent', 'Sent'], ['replied', 'Replied'], ['bounced', 'Bounced'], ['unsubscribed', 'Unsubscribed'], ['no_email', 'No email']];
const PAGE = 50;

export default async function ContactsPage({ searchParams }) {
  const sp = await searchParams;
  const status = STATUSES.some(([k]) => k === sp.status) ? sp.status : 'all';
  const issue = ISSUES.includes(sp.issue) ? sp.issue : '';
  const q = String(sp.q || '').trim();
  const page = Math.max(1, parseInt(sp.page) || 1);
  const me = await getUser();

  const where = [];
  const p = [];
  if (status !== 'all') { p.push(status); where.push(`status = $${p.length}`); }
  if (issue) { p.push(issue); where.push(`$${p.length} = any(issues)`); }
  if (q) { p.push(`%${q}%`); where.push(`(name ilike $${p.length} or email ilike $${p.length} or category ilike $${p.length})`); }
  const w = where.length ? 'where ' + where.join(' and ') : '';

  const [{ rows: counts }, { rows: total }, { rows: leads }] = await Promise.all([
    query('select status, count(*)::int n from leads group by status'),
    query(`select count(*)::int n from leads ${w}`, p),
    query(`select id, name, email, category, issues, status, stage, score, last_activity_at from leads ${w} order by score desc nulls last, name limit ${PAGE} offset ${(page - 1) * PAGE}`, p),
  ]);
  const by = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  const all = counts.reduce((a, c) => a + c.n, 0);
  const pages = Math.max(1, Math.ceil(total[0].n / PAGE));
  const href = (o) => {
    const u = new URLSearchParams({ ...(status !== 'all' && { status }), ...(issue && { issue }), ...(q && { q }), ...o });
    for (const [k, v] of [...u]) if (!v || v === 'all') u.delete(k);
    return '/dashboard/contacts' + (u.size ? `?${u}` : '');
  };
  const tone = (s) => (s === 'replied' ? 'on' : s === 'bounced' || s === 'unsubscribed' || s === 'invalid' ? 'wn' : '');

  return (
    <div className="vw" style={{ display: 'grid', gap: 20 }}>
      {all === 0 ? (
        <div className="cd" style={{ padding: 32 }}>
          <div className="sf" style={{ fontSize: 28 }}>No leads yet</div>
          <p style={{ color: '#96949F', margin: '8px 0 20px', maxWidth: 520 }}>Import your scraped leads CSV. Each lead is checked for the five issues (no website, no SSL, not mobile-friendly, SEO gaps, dated design) so emails can be written around them.</p>
          {me?.role === 'admin' ? <LeadImport /> : <p className="sub">Ask an admin to import the leads.</p>}
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {STATUSES.map(([k, label]) => (
                <Link key={k} href={href({ status: k, page: '' })} className={`tg${k === status ? ' on' : ''}`}>{label} · {(k === 'all' ? all : by[k] || 0).toLocaleString()}</Link>
              ))}
            </div>
            {me?.role === 'admin' && <LeadImport compact />}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="mo">Issue</span>
            <Link href={href({ issue: '', page: '' })} className={`tg${!issue ? ' on' : ''}`}>Any</Link>
            {ISSUES.map((i) => <Link key={i} href={href({ issue: i, page: '' })} className={`tg${issue === i ? ' on' : ''}`}>{ISSUE_LABEL[i]}</Link>)}
            <form action="/dashboard/contacts" style={{ marginLeft: 'auto' }}>
              {status !== 'all' && <input type="hidden" name="status" value={status} />}
              {issue && <input type="hidden" name="issue" value={issue} />}
              <input className="inp" name="q" defaultValue={q} placeholder="Search name, email, category…" style={{ width: 260, height: 36 }} />
            </form>
          </div>

          <div className="cd" style={{ padding: '6px 20px', overflowX: 'auto' }}>
            <div style={{ minWidth: 820 }}>
              <div className="rw mo" style={{ gridTemplateColumns: cols, borderTop: 0 }}><span>Business</span><span>Email</span><span>Issues</span><span>Status</span><span>Score</span></div>
              {leads.length === 0 && <div style={{ padding: '28px 0', color: '#6f6d79' }}>No leads match these filters.</div>}
              {leads.map((l) => (
                <div key={l.id} className="rw" style={{ gridTemplateColumns: cols }}>
                  <div style={{ minWidth: 0 }}><b style={{ fontWeight: 500 }}>{l.name}</b><div className="sub" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.category}</div></div>
                  <span style={{ color: l.email ? '#b4b2bd' : '#6f6d79', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.email || 'Phone only'}</span>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{l.issues.map((i) => <span key={i} className="tg" style={{ padding: '2px 7px', fontSize: 9.5 }}>{ISSUE_LABEL[i]}</span>)}</div>
                  <span className={`tg ${tone(l.status)}`} style={{ justifySelf: 'start' }}>{l.status.replace('_', ' ')}</span>
                  <span className="mo">{l.score ?? '–'}</span>
                </div>
              ))}
            </div>
          </div>
          {pages > 1 && (
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'center' }}>
              {page > 1 && <Link className="bt" href={href({ page: String(page - 1) })}>← Previous</Link>}
              <span className="mo">Page {page} of {pages}</span>
              {page < pages && <Link className="bt" href={href({ page: String(page + 1) })}>Next →</Link>}
            </div>
          )}
        </>
      )}
    </div>
  );
}
