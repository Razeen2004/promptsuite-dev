import Link from 'next/link';
import { Fragment } from 'react';
import { query, one } from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { mailboxIdsFor } from '@/lib/access';
import { ISSUES, ISSUE_LABEL } from '@/lib/leads/classify';
import LeadImport from '@/components/dashboard/LeadImport';
import LiveRefresh from '@/components/dashboard/LiveRefresh';
import AutoForm from '@/components/dashboard/AutoForm';
import ContactsTable from '@/components/dashboard/ContactsTable';
import { leadFilter } from '@/lib/leads/filter';
import { auditPath } from '@/lib/mail/unsub';
import { verifyRecipient } from '@/lib/send/verify';
import { revalidatePath } from 'next/cache';
import CheckEmail from '@/components/dashboard/CheckEmail';

async function checkEmail(id) {
  'use server';
  await requireUser();
  const lead = await one('select email from leads where id = $1', [id]);
  if (!lead?.email) return 'No address to check.';
  const result = await verifyRecipient(id, lead.email, true);
  revalidatePath('/dashboard/contacts');
  return result.detail;
}

export const metadata = { title: 'Contacts & CRM' };
export const dynamic = 'force-dynamic';

const STATUSES = [['all', 'All'], ['new', 'Not emailed'], ['sent', 'Emailed'], ['replied', 'Replied'], ['bounced', 'Bounced'], ['unsubscribed', 'Unsubscribed'], ['no_email', 'No email']];
const SORTS = { score: 'l.score desc nulls last, l.name', recent: 'l.last_activity_at desc nulls last, l.name', name: 'l.name' };
const SIZES = [25, 50, 100, 200];
const UUID = /^[0-9a-f-]{36}$/i;

const statusLabel = (s) => STATUSES.find(([k]) => k === s)?.[1] || s;
const when = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '');
const cat = (c) => String(c || '').split(';')[0].trim();
const Issue = ({ id }) => <span className={`chip i-${id}`}>{ISSUE_LABEL[id]}</span>;

export default async function ContactsPage({ searchParams }) {
  const sp = await searchParams;
  const me = await requireUser();
  const { f: flt, build } = leadFilter(sp);
  const status = flt.status || 'all';
  const issues = flt.issue ? flt.issue.split(',') : [];
  const f = { ...flt, sort: SORTS[sp.sort] ? sp.sort : '' };
  const size = SIZES.includes(Number(sp.size)) ? Number(sp.size) : 50;
  const base = build({ withStatus: false }); // status tabs show counts for the other filters
  const { sql, values } = build();

  const [{ rows: counts }, { n: total }, { rows: lists }, { rows: states }, { rows: cats }, everything] = await Promise.all([
    query(`select l.status, count(*)::int n from leads l ${base.sql} group by l.status`, base.values),
    one(`select count(*)::int n from leads l ${sql}`, values),
    query('select source k, count(*)::int n from leads where source is not null group by 1 order by 1'),
    query('select state k, count(*)::int n from leads where state is not null group by 1 order by 2 desc'),
    query("select trim(split_part(category, ';', 1)) k, count(*)::int n from leads where category is not null group by 1 order by 2 desc limit 60"),
    one('select count(*)::int n from leads'),
  ]);
  const pages = Math.max(1, Math.ceil(total / size));
  const page = Math.min(pages, Math.max(1, parseInt(sp.page) || 1)); // stays valid after deleting
  const { rows: leads } = await query(
    `select l.id, l.name, l.email, l.phone, l.category, l.issues, l.status, l.stage, l.score, l.tier, l.state,
            l.email_check, s.n as emails, s.last_at, s.last_status
     from leads l left join lateral (
       select count(*)::int n, max(created_at) last_at, (array_agg(status order by created_at desc))[1] last_status
       from messages m where m.lead_id = l.id and m.direction = 'out'
     ) s on true ${sql} order by ${SORTS[f.sort || 'score']}, l.id limit ${size} offset ${(page - 1) * size}`, values);

  const by = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  const matching = counts.reduce((a, c) => a + c.n, 0);

  const state = { ...(status !== 'all' && { status }), ...(issues.length && { issue: issues.join(',') }), ...Object.fromEntries(Object.entries(f).filter(([k, v]) => v && k !== 'status' && k !== 'issue')), ...(size !== 50 && { size: String(size) }), ...(page > 1 && { page: String(page) }) };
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
  const numbers = [...new Set([1, page - 2, page - 1, page, page + 1, page + 2, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const rows = leads.map((l) => ({
    check: ['bounced', 'unsubscribed'].includes(l.status) || l.email_check?.mode !== 'domain' ? null : l.email_check.detail,
    id: l.id, name: l.name, email: l.email, phone: l.phone, issues: l.issues, status: l.status, statusLabel: statusLabel(l.status),
    stage: l.stage, score: l.score, tier: l.tier, where: [cat(l.category), l.state].filter(Boolean).join(' · '),
    emails: l.emails, lastAt: when(l.last_at), lastStatus: l.last_status?.replace('_', ' '), href: href({ id: l.id }),
  }));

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
          {STATUSES.filter(([k]) => k !== 'no_email' || by.no_email).map(([k, label]) => (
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
          {size !== 50 && <input type="hidden" name="size" value={size} />}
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
            <span className="lbl">{total.toLocaleString()} match</span>
            {active.map(([k, label, rest]) => <Link key={k + label} href={href({ [k]: rest || '', page: '', id: '' })} className="chip on-f">{label} ✕</Link>)}
            <Link href="/dashboard/contacts" className="lnk">Clear all</Link>
          </div>
        )}
      </div>

      <ContactsTable
        key={JSON.stringify(flt)}
        rows={rows} total={total} filter={flt} openId={open?.id || null} canDelete={me.role === 'admin'}
      />

      <div className="pager">
        <span className="sub">{total ? `${((page - 1) * size + 1).toLocaleString()}–${Math.min(page * size, total).toLocaleString()} of ${total.toLocaleString()}` : '0 contacts'}</span>
        <nav aria-label="Pages">
          {page > 1 ? <Link href={href({ page: String(page - 1), id: '' })}>←</Link> : <span>←</span>}
          {numbers.map((n, i) => (
            <Fragment key={n}>
              {i > 0 && n - numbers[i - 1] > 1 && <span>…</span>}
              <Link href={href({ page: n === 1 ? '' : String(n), id: '' })} className={n === page ? 'on' : ''} aria-current={n === page ? 'page' : undefined}>{n}</Link>
            </Fragment>
          ))}
          {page < pages ? <Link href={href({ page: String(page + 1), id: '' })}>→</Link> : <span>→</span>}
        </nav>
        <div className="seg sm" aria-label="Rows per page">
          {SIZES.map((n) => <Link key={n} href={href({ size: n === 50 ? '' : String(n), page: '', id: '' })} className={n === size ? 'on' : ''}>{n}</Link>)}
        </div>
      </div>

      {open && (
        <>
          <Link href={href({ id: '' })} scroll={false} className="shade" aria-label="Close details" />
          <aside className="drawer" aria-label="Contact details">
            <div className="row-b"><span className={`badge s-${open.status}`}>{statusLabel(open.status)}</span><Link href={href({ id: '' })} scroll={false} className="bt">Close</Link></div>
            <div><h2 className="sf">{open.name}</h2><div className="sub">{open.category}</div></div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {history.length > 0 && <Link className="bt p" href={`/dashboard/inbox?f=sent&t=${open.id}`}>Open conversation</Link>}
              <a className="bt" href={auditPath(open.id)} target="_blank" rel="noreferrer">View audit ↗</a>
              {open.email && !['bounced', 'unsubscribed'].includes(open.status) && <Link className={`bt${history.length ? '' : ' p'}`} href={`/dashboard/inbox?compose=${open.id}`}>Write email</Link>}
            </div>
            {open.email && !['bounced', 'unsubscribed'].includes(open.status) &&
              <CheckEmail key={open.id} action={checkEmail.bind(null, open.id)} check={open.email_check?.mode === 'domain' ? open.email_check : null} />}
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
