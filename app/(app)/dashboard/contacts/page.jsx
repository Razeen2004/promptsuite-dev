import Link from 'next/link';
import { query, one } from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { mailboxIdsFor } from '@/lib/access';
import { ISSUES, ISSUE_LABEL } from '@/lib/leads/classify';
import LeadImport from '@/components/dashboard/LeadImport';
import LiveRefresh from '@/components/dashboard/LiveRefresh';
import AutoForm from '@/components/dashboard/AutoForm';

export const metadata = { title: 'Contacts & CRM' };
export const dynamic = 'force-dynamic';

const STATUSES = [['all', 'All'], ['new', 'Not emailed'], ['sent', 'Emailed'], ['replied', 'Replied'], ['bounced', 'Bounced'], ['unsubscribed', 'Unsubscribed'], ['no_email', 'No email']];
const SORTS = { score: 'l.score desc nulls last, l.name', recent: 'l.last_activity_at desc nulls last, l.name', name: 'l.name' };
const PAGE = 50;
const UUID = /^[0-9a-f-]{36}$/i;

const statusLabel = (s) => STATUSES.find(([k]) => k === s)?.[1] || s;
const when = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '');
const cat = (c) => String(c || '').split(';')[0].trim();
const Issue = ({ id }) => <span className={`chip i-${id}`}>{ISSUE_LABEL[id]}</span>;

export default async function ContactsPage({ searchParams }) {
  const sp = await searchParams;
  const me = await requireUser();
  const status = STATUSES.some(([k]) => k === sp.status) ? sp.status : 'all';
  const issues = String(sp.issue || '').split(',').filter((i) => ISSUES.includes(i));
  const f = {
    q: String(sp.q || '').trim(), list: String(sp.list || ''), state: String(sp.state || ''),
    cat: String(sp.cat || ''), tier: ['A', 'B'].includes(sp.tier) ? sp.tier : '', sort: SORTS[sp.sort] ? sp.sort : '',
  };
  const page = Math.max(1, parseInt(sp.page) || 1);

  // Every filter except status, so the status tabs can show counts for the current selection.
  const where = [];
  const p = [];
  const add = (sql, v) => { p.push(v); where.push(sql.replaceAll('?', `$${p.length}`)); };
  if (f.q) add('(l.name ilike ? or l.email ilike ? or l.category ilike ? or l.address ilike ? or l.phone ilike ?)', `%${f.q}%`);
  if (issues.length) add('l.issues @> ?::text[]', issues);
  if (f.list) add('l.source = ?', f.list);
  if (f.state) add('l.state = ?', f.state);
  if (f.cat) add("trim(split_part(l.category, ';', 1)) = ?", f.cat);
  if (f.tier) add('l.tier = ?', f.tier);
  const base = [...where], baseP = [...p];
  if (status !== 'all') add('l.status = ?', status);
  const w = (a) => (a.length ? 'where ' + a.join(' and ') : '');

  const [{ rows: counts }, { rows: total }, { rows: leads }, { rows: lists }, { rows: states }, { rows: cats }, everything] = await Promise.all([
    query(`select l.status, count(*)::int n from leads l ${w(base)} group by l.status`, baseP),
    query(`select count(*)::int n from leads l ${w(where)}`, p),
    query(
      `select l.id, l.name, l.email, l.phone, l.category, l.issues, l.status, l.stage, l.score, l.tier, l.source, l.state,
              s.n as emails, s.last_at, s.last_status
       from leads l left join lateral (
         select count(*)::int n, max(created_at) last_at, (array_agg(status order by created_at desc))[1] last_status
         from messages m where m.lead_id = l.id and m.direction = 'out'
       ) s on true ${w(where)} order by ${SORTS[f.sort || 'score']} limit ${PAGE} offset ${(page - 1) * PAGE}`, p),
    query('select source k, count(*)::int n from leads where source is not null group by 1 order by 1'),
    query('select state k, count(*)::int n from leads where state is not null group by 1 order by 2 desc'),
    query("select trim(split_part(category, ';', 1)) k, count(*)::int n from leads where category is not null group by 1 order by 2 desc limit 60"),
    one('select count(*)::int n from leads'),
  ]);

  const by = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  const matching = counts.reduce((a, c) => a + c.n, 0);
  const pages = Math.max(1, Math.ceil(total[0].n / PAGE));

  const state = { ...(status !== 'all' && { status }), ...(issues.length && { issue: issues.join(',') }), ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)), ...(page > 1 && { page: String(page) }) };
  const href = (o) => {
    const u = new URLSearchParams({ ...state, ...o });
    for (const [k, v] of [...u]) if (!v || v === 'all') u.delete(k);
    return '/dashboard/contacts' + (u.size ? `?${u}` : '');
  };
  const toggle = (i) => (issues.includes(i) ? issues.filter((x) => x !== i) : [...issues, i]).join(',');
  const active = [
    f.q && ['q', `“${f.q}”`], f.list && ['list', f.list], f.state && ['state', f.state], f.cat && ['cat', f.cat], f.tier && ['tier', `Tier ${f.tier}`],
    ...issues.map((i) => ['issue', ISSUE_LABEL[i], toggle(i)]),
  ].filter(Boolean);

  // Details panel
  let open = null, history = [];
  if (UUID.test(sp.id || '')) {
    open = await one('select * from leads where id = $1', [sp.id]);
    if (open) {
      const admin = me.role === 'admin';
      ({ rows: history } = await query(
        `select id, direction, subject, status, created_at from messages where lead_id = $1 and direction <> 'note' ${admin ? '' : 'and mailbox_id = any($2::uuid[])'} order by created_at desc`,
        admin ? [open.id] : [open.id, await mailboxIdsFor(me)],
      ));
    }
  }

  if (everything.n === 0) {
    return (
      <div className="cd vw" style={{ padding: 32 }}>
        <div className="sf" style={{ fontSize: 28 }}>No leads yet</div>
        <p style={{ color: '#96949F', margin: '8px 0 20px', maxWidth: 520 }}>Import your scraped leads CSV. Each lead is checked for the five issues (no website, no SSL, not mobile-friendly, SEO gaps, dated design) so emails can be written around them.</p>
        {me.role === 'admin' ? <LeadImport /> : <p className="sub">Ask an admin to import the leads.</p>}
      </div>
    );
  }

  const Select = ({ name, all, options }) => (
    <select className={`inp${f[name] ? ' set' : ''}`} name={name} defaultValue={f[name]} key={`${name}:${f[name]}`} aria-label={all}>
      <option value="">{all}</option>
      {options.map((o) => <option key={o.k} value={o.k}>{o.k} ({o.n})</option>)}
    </select>
  );

  return (
    <div className="vw" style={{ display: 'grid', gap: 14, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div className="row-b">
        <nav className="tabs" aria-label="Status">
          {STATUSES.map(([k, label]) => (
            <Link key={k} href={href({ status: k, page: '', id: '' })} className={k === status ? 'on' : ''}>{label}<i>{(k === 'all' ? matching : by[k] || 0).toLocaleString()}</i></Link>
          ))}
        </nav>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <LiveRefresh every={8000} />
          {me.role === 'admin' && <LeadImport compact />}
        </div>
      </div>

      <div className="cd filters">
        <AutoForm action="/dashboard/contacts" className="f-row">
          {status !== 'all' && <input type="hidden" name="status" value={status} />}
          {issues.length > 0 && <input type="hidden" name="issue" value={issues.join(',')} />}
          <input className="inp" type="search" name="q" key={f.q} defaultValue={f.q} placeholder="Search name, email, phone, address…" aria-label="Search" />
          <Select name="list" all="All lists" options={lists} />
          <Select name="state" all="All states" options={states} />
          <Select name="cat" all="All categories" options={cats} />
          <Select name="tier" all="Any tier" options={[{ k: 'A', n: 'best' }, { k: 'B', n: 'good' }]} />
          <select className="inp" name="sort" defaultValue={f.sort} key={`sort:${f.sort}`} aria-label="Sort by">
            <option value="">Sort: score</option><option value="recent">Sort: recent activity</option><option value="name">Sort: name</option>
          </select>
        </AutoForm>
        <div className="f-issues">
          <span className="lbl">Website problems</span>
          {ISSUES.map((i) => <Link key={i} href={href({ issue: toggle(i), page: '', id: '' })} className={`chip i-${i} pick${issues.includes(i) ? ' on' : ''}`} aria-pressed={issues.includes(i)}>{issues.includes(i) ? '✓ ' : ''}{ISSUE_LABEL[i]}</Link>)}
        </div>
        {active.length > 0 && (
          <div className="f-issues">
            <span className="lbl">{total[0].n.toLocaleString()} match</span>
            {active.map(([k, label, rest]) => <Link key={k + label} href={href({ [k]: rest || '', page: '', id: '' })} className="chip on-f">{label} ✕</Link>)}
            <Link href="/dashboard/contacts" className="lnk">Clear all</Link>
          </div>
        )}
      </div>

      <div className="cd tbl">
        <table>
          <thead><tr><th>Business</th><th>Contact</th><th>Website problems</th><th>Status</th><th>Last email</th><th>Score</th></tr></thead>
          <tbody>
            {leads.length === 0 && <tr><td colSpan={6} style={{ color: '#6f6d79', padding: 28 }}>No leads match these filters.</td></tr>}
            {leads.map((l) => (
              <tr key={l.id} className={open?.id === l.id ? 'on' : ''}>
                <td><Link href={href({ id: l.id })} scroll={false} className="rowlink"><b>{l.name}</b></Link><div className="sub">{[cat(l.category), l.state].filter(Boolean).join(' · ')}</div></td>
                <td><div className={l.email ? '' : 'sub'}>{l.email || 'No email'}</div><div className="sub">{l.phone}</div></td>
                <td><div className="chips">{l.issues.map((i) => <Issue key={i} id={i} />)}</div></td>
                <td><span className={`badge s-${l.status}`}>{statusLabel(l.status)}</span>{l.stage !== 'Lead' && <div className="sub">{l.stage}</div>}</td>
                <td>{l.emails ? <><div>{when(l.last_at)} <span className="sub">· {l.emails} sent</span></div><div className="sub">{l.last_status.replace('_', ' ')}</div></> : <span className="sub">—</span>}</td>
                <td><b>{l.score ?? '–'}</b>{l.tier && <div className="sub">Tier {l.tier}</div>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'center' }}>
          {page > 1 && <Link className="bt" href={href({ page: String(page - 1), id: '' })}>← Previous</Link>}
          <span className="mo">Page {page} of {pages}</span>
          {page < pages && <Link className="bt" href={href({ page: String(page + 1), id: '' })}>Next →</Link>}
        </div>
      )}

      {open && (
        <>
          <Link href={href({ id: '' })} scroll={false} className="shade" aria-label="Close details" />
          <aside className="drawer" aria-label="Contact details">
            <div className="row-b"><span className={`badge s-${open.status}`}>{statusLabel(open.status)}</span><Link href={href({ id: '' })} scroll={false} className="bt">Close</Link></div>
            <div><h2 className="sf">{open.name}</h2><div className="sub">{open.category}</div></div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {history.length > 0 && <Link className="bt p" href={`/dashboard/inbox?f=sent&t=${open.id}`}>Open conversation</Link>}
              {open.email && !['bounced', 'unsubscribed'].includes(open.status) && <Link className={`bt${history.length ? '' : ' p'}`} href={`/dashboard/inbox?compose=${open.id}`}>Write email</Link>}
            </div>
            <dl className="facts">
              {[['Email', open.email], ['Phone', open.phone], ['Website', open.website], ['Address', open.address], ['Segment', open.segment], ['Stage', open.stage],
                ['Rating', open.rating != null && `${Number(open.rating)} ★ (${open.reviews} reviews)`], ['Score', open.score != null && `${open.score} · tier ${open.tier || '–'}`], ['List', open.source], ['Notes', open.notes]]
                .filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{k === 'Website' ? <a href={v} target="_blank" rel="noreferrer">{v}</a> : v}</dd></div>)}
            </dl>
            {open.issues.length > 0 && <div><div className="lbl">Website problems</div><div className="chips" style={{ marginTop: 8 }}>{open.issues.map((i) => <Issue key={i} id={i} />)}</div>{open.reasons && <p className="sub" style={{ margin: '8px 0 0' }}>{open.reasons.split(';').join(' · ')}</p>}</div>}
            <div>
              <div className="lbl">Emails</div>
              {history.length === 0 && <p className="sub" style={{ margin: '8px 0 0' }}>Nothing sent yet.</p>}
              {history.map((m) => (
                <Link key={m.id} href={`/dashboard/inbox?f=sent&t=${open.id}`} className="hist">
                  <span>{m.direction === 'in' ? '↩' : '→'} {m.subject}</span>
                  <span className="sub">{when(m.created_at)} · {m.status.replace('_', ' ')}</span>
                </Link>
              ))}
            </div>
          </aside>
        </>
      )}
    </div>
  );
}
