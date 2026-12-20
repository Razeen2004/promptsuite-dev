import Link from 'next/link';
import { requireUser } from '@/lib/auth/session';
import { query, one } from '@/lib/db';
import { mailboxIdsFor } from '@/lib/access';
import CampaignControls from '@/components/dashboard/CampaignControls';

export const metadata = { title: 'Campaigns' };
export const dynamic = 'force-dynamic';

const num = { fontSize: 44, lineHeight: 1.1, marginTop: 8 };
const hint = { color: '#96949F', fontSize: 12.5, marginTop: 20 };
const TONE = { running: 'on', paused: 'wn', draft: '', done: '' };

const ago = (d) => {
  const s = Math.max(1, Math.round((Date.now() - new Date(d)) / 1000));
  return s < 3600 ? `${Math.max(1, Math.round(s / 60))}m` : s < 86400 ? `${Math.round(s / 3600)}h` : `${Math.round(s / 86400)}d`;
};

export default async function CampaignPage({ searchParams }) {
  const sp = await searchParams;
  const me = await requireUser();
  const ids = await mailboxIdsFor(me);
  const { rows: all } = await query(
    `select c.*, m.address, m.display_name from campaigns c left join mailboxes m on m.id = c.mailbox_id
     where c.mailbox_id = any($1::uuid[]) order by (c.status = 'running') desc, c.created_at desc`,
    [ids],
  );

  if (all.length === 0) {
    return (
      <div className="cd vw" style={{ padding: 32 }}>
        <div className="sf" style={{ fontSize: 28 }}>No campaigns yet</div>
        <p style={{ color: '#96949F', margin: '8px 0 20px', maxWidth: 560 }}>A campaign picks the leads to contact, the mailbox they come from and the daily limit. Emails go out evenly through your send window, so you stay inside your quota.</p>
        {ids.length ? <Link href="/dashboard/campaigns/new" className="bt p">New campaign</Link> : <p className="sub">You need a mailbox first. {me.role === 'admin' ? <Link href="/dashboard/mailboxes" style={{ color: '#BCA5F5' }}>Add one</Link> : 'Ask an admin to assign one to you.'}</p>}
      </div>
    );
  }

  const c = all.find((x) => x.id === sp.c) || all[0];
  const tz = c.timezone;
  const [today, stats, days, activity, queue] = await Promise.all([
    one("select count(*)::int n from campaign_leads where campaign_id = $1 and status = 'sent' and (sent_at at time zone $2)::date = (now() at time zone $2)::date", [c.id, tz]),
    one(
      `select count(*) filter (where cl.status in ('queued','sending'))::int queued,
              count(*) filter (where cl.status = 'sent')::int sent,
              count(*) filter (where l.status = 'replied')::int replied,
              count(*) filter (where l.status = 'bounced')::int bounced,
              count(*) filter (where l.status = 'unsubscribed')::int unsub,
              count(*) filter (where cl.status = 'failed')::int failed
       from campaign_leads cl join leads l on l.id = cl.lead_id where cl.campaign_id = $1`, [c.id]),
    query("select (sent_at at time zone $2)::date d, count(*)::int n from campaign_leads where campaign_id = $1 and status = 'sent' group by 1 order by 1 desc limit 10", [c.id, tz]),
    query(
      `select m.created_at, m.direction, m.status, m.subject, l.name, l.email from messages m join leads l on l.id = m.lead_id
       where m.campaign_id = $1 or (m.direction = 'in' and m.lead_id in (select lead_id from campaign_leads where campaign_id = $1))
       order by m.created_at desc limit 6`, [c.id]),
    query(
      `select l.name, l.email, l.category from campaign_leads cl join leads l on l.id = cl.lead_id
       where cl.campaign_id = $1 and cl.status = 'queued' order by l.score desc nulls last, l.created_at limit 5`, [c.id]),
  ]);
  const limit = c.daily_limit;
  const pct = Math.min(100, (today.n / limit) * 100);
  const max = Math.max(limit, ...days.rows.map((r) => r.n));
  const bars = [...days.rows].reverse();
  const done = Math.max(0, Math.ceil(stats.queued / limit));

  return (
    <div className="vw" style={{ display: 'grid', gap: 20 }}>
      {all.length > 1 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {all.map((x) => <Link key={x.id} href={`/dashboard?c=${x.id}`} className={`tg${x.id === c.id ? ' on' : ''}`}>{x.name} · {x.status}</Link>)}
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h2 className="sf" style={{ margin: 0, fontSize: 36, lineHeight: 1 }}>{c.name}</h2>
            <span className={`tg ${TONE[c.status]}`}>{c.status}</span>
          </div>
          <p style={{ margin: '8px 0 0', color: '#96949F' }}>sending as {c.address || '—'} · {limit} emails a day, {c.window_start}–{c.window_end} {tz.split('/').pop().replace('_', ' ')}{process.env.RESEND_API_KEY ? '' : ' · dry run, nothing is really sent'}</p>
        </div>
        <CampaignControls id={c.id} status={c.status} />
      </div>

      <div className="gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(200px,100%),1fr))' }}>
        <div className="cd"><div className="mo">Sent today</div><div className="sf" style={num}>{today.n}<span style={{ color: '#6f6d79', fontSize: 26 }}> / {limit}</span></div><div className="bar" style={{ marginTop: 12 }}><i style={{ width: `${pct}%` }} /></div><div className="sub" style={{ marginTop: 8 }}>{Math.max(0, limit - today.n)} left today</div></div>
        <div className="cd"><div className="mo">In queue</div><div className="sf" style={num}>{stats.queued.toLocaleString()}</div><div style={hint}>{stats.queued ? `About ${done} sending day${done === 1 ? '' : 's'} left at this pace` : 'Queue is empty'}</div></div>
        <div className="cd"><div className="mo">Replies</div><div className="sf" style={num}>{stats.replied}</div><div style={hint}>{stats.sent ? `${((stats.replied / stats.sent) * 100).toFixed(1)}% of sent` : 'None sent yet'}</div></div>
        <div className="cd"><div className="mo">Bounced</div><div className="sf" style={num}>{stats.bounced}</div><div style={hint}>{stats.unsub ? `${stats.unsub} unsubscribed · ` : ''}Removed from the queue automatically</div></div>
      </div>

      <div className="gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(380px,100%),1fr))' }}>
        <div className="cd">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div style={{ fontWeight: 500 }}>Sending schedule</div><span className="mo">{limit} per day</span></div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 150, marginTop: 22, borderBottom: '1px solid #24242D' }}>
            {bars.length === 0 && <div className="sub" style={{ alignSelf: 'center', margin: '0 auto' }}>Nothing sent yet</div>}
            {bars.map((r) => <div key={r.d} title={`${r.n} sent`} style={{ flex: 1, height: `${(r.n / max) * 100}%`, minHeight: 4, background: '#BCA5F5', borderRadius: '4px 4px 0 0' }} />)}
            {Array.from({ length: Math.max(0, Math.min(6, done)) }, (_, i) => <div key={i} style={{ flex: 1, height: '100%', border: '1px dashed #3a3a46', borderBottom: 0, borderRadius: '4px 4px 0 0' }} />)}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }} className="mo"><span>{bars[0] ? String(bars[0].d).slice(5, 10) : '—'}</span><span>Planned</span></div>
        </div>
        <div className="cd">
          <div style={{ fontWeight: 500, marginBottom: 6 }}>Recent activity</div>
          {activity.rows.length === 0 && <p className="sub">Activity shows up here once emails go out.</p>}
          {activity.rows.map((a, i) => {
            const reply = a.direction === 'in';
            const bounced = a.status === 'bounced' || a.status === 'complained';
            return (
              <div key={i} className="rw" style={{ gridTemplateColumns: '28px 1fr auto' }}>
                <span className={`tg ${reply ? 'on' : bounced ? 'wn' : ''}`} style={{ padding: '3px 6px' }}>{reply ? '↩' : bounced ? '!' : '→'}</span>
                <div style={{ minWidth: 0 }}><b style={{ fontWeight: 500 }}>{a.name}</b> {reply ? 'replied' : bounced ? 'bounced' : a.status === 'dry_run' ? 'dry run' : 'sent'}<div className="sub" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.subject}</div></div>
                <span className="mo">{ago(a.created_at)}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="cd">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}><div style={{ fontWeight: 500 }}>Next in queue</div><span className="mo">Highest score first</span></div>
        {queue.rows.length === 0 && <p className="sub">Nothing waiting.</p>}
        {queue.rows.map((q) => (
          <div key={q.email} className="rw" style={{ gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1.4fr) auto' }}>
            <div style={{ minWidth: 0 }}><b style={{ fontWeight: 500 }}>{q.name}</b><div className="sub">{q.category}</div></div>
            <span style={{ color: '#b4b2bd', overflow: 'hidden', textOverflow: 'ellipsis' }}>{q.email}</span>
            <span className="tg">Queued</span>
          </div>
        ))}
      </div>
    </div>
  );
}
