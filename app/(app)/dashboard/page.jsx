import Link from 'next/link';
import { requireUser } from '@/lib/auth/session';
import { query, one } from '@/lib/db';
import { mailboxIdsFor } from '@/lib/access';
import { canSend, niceDate, nextOpen, plan, perDay, rulesOf } from '@/lib/send/schedule';
import CampaignControls, { GapControl } from '@/components/dashboard/CampaignControls';
import LiveRefresh from '@/components/dashboard/LiveRefresh';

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
    `select c.*, to_char(c.start_on, 'YYYY-MM-DD') as start_date, m.address, m.display_name, m.daily_limit as mailbox_limit from campaigns c left join mailboxes m on m.id = c.mailbox_id
     where c.mailbox_id = any($1::uuid[]) order by (c.status = 'running') desc, c.created_at desc`,
    [ids],
  );

  // Overview across every mailbox this person can use: campaigns and hand-written emails alike.
  const o = await one(
    `select (select count(*)::int from leads) contacts,
       (select count(*)::int from leads where status = 'new') ready,
       count(*) filter (where direction = 'out' and (created_at at time zone 'Asia/Karachi')::date = (now() at time zone 'Asia/Karachi')::date)::int today,
       count(*) filter (where direction = 'out')::int sent,
       count(distinct lead_id) filter (where direction = 'in')::int replies,
       count(*) filter (where direction = 'out' and status in ('bounced','complained','failed'))::int problems
     from messages where mailbox_id = any($1::uuid[])`,
    [ids],
  );
  const overview = (
    <>
      <div className="row-b"><span className="lbl">All activity</span><LiveRefresh every={5000} /></div>
      <div className="stats">
        {[['Contacts', o.contacts, `${o.ready.toLocaleString()} not emailed yet`, '/dashboard/contacts'],
          ['Emails sent', o.sent, `${o.today} today`, '/dashboard/inbox?f=sent'],
          ['Replies', o.replies, o.sent ? 'people who wrote back' : 'none yet', '/dashboard/inbox'],
          ['Problems', o.problems, 'bounced or failed', '/dashboard/contacts?status=bounced']].map(([label, n, sub, to]) => (
          <Link key={label} href={to} className="cd stat"><div className="lbl">{label}</div><div className="sf">{n.toLocaleString()}</div><div className="sub">{sub}</div></Link>
        ))}
      </div>
    </>
  );

  if (all.length === 0) {
    return (
      <div className="vw" style={{ display: 'grid', gap: 16 }}>
      {overview}
      <div className="cd" style={{ padding: 32 }}>
        <div className="sf" style={{ fontSize: 28 }}>No campaigns yet</div>
        <p style={{ color: '#96949F', margin: '8px 0 20px', maxWidth: 560 }}>A campaign picks the leads to contact, the mailbox they come from and the daily limit. Emails go out evenly through your send window, so you stay inside your quota.</p>
        {ids.length ? <Link href="/dashboard/campaigns/new" className="bt p">New campaign</Link> : <p className="sub">You need a mailbox first. {me.role === 'admin' ? <Link href="/dashboard/mailboxes" style={{ color: '#BCA5F5' }}>Add one</Link> : 'Ask an admin to assign one to you.'}</p>}
      </div>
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
              count(*) filter (where cl.status = 'sent' and exists (
                select 1 from messages m where m.campaign_id = cl.campaign_id and m.lead_id = cl.lead_id
                  and m.direction = 'out' and m.status = 'bounced'
              ))::int bounced,
              count(*) filter (where l.status = 'unsubscribed')::int unsub,
              count(*) filter (where cl.status = 'skipped')::int skipped,
              count(*) filter (where cl.status = 'failed' or exists (
                select 1 from messages m where m.campaign_id = cl.campaign_id and m.lead_id = cl.lead_id
                  and m.direction = 'out' and m.status = 'failed'
              ))::int failed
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
  const mins = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const autoGap = Math.max(1, Math.round((mins(c.window_end) - mins(c.window_start)) / Math.max(1, limit)));
  const rules = rulesOf(c);
  const daily = perDay({ dailyLimit: limit, mailboxLimit: c.mailbox_limit, gap: c.gap_minutes, windowStart: c.window_start, windowEnd: c.window_end });
  const open = nextOpen(rules);
  const forecast = plan(stats.queued, rules, daily);
  const beat = await one('select extract(epoch from now() - ticked_at)::int as age from worker_state where id = 1');
  const stalled = !beat || beat.age > 120; // it ticks every 15 seconds
  const done = forecast?.days || 0;
  const due = c.next_send_at ? new Date(c.next_send_at) - Date.now() : 0;
  const nextText = c.status !== 'running' ? `Campaign is ${c.status}` : !stats.queued ? 'Nothing left to send'
    : !canSend(rules) ? `Next send window: ${niceDate(open.date)} at ${open.time}` : today.n >= daily ? 'Daily limit reached, resumes next sending day'
    : due > 0 ? `Next email in about ${Math.ceil(due / 60000)} min` : 'Next email within a few seconds';
  const pct = Math.min(100, (today.n / limit) * 100);
  const max = Math.max(limit, ...days.rows.map((r) => r.n));
  const bars = [...days.rows].reverse();

  return (
    <div className="vw" style={{ display: 'grid', gap: 20 }}>
      {overview}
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
          <p style={{ margin: '8px 0 0', color: '#96949F' }}>sending as {c.address || '—'} · {limit} emails a day, {c.window_start}–{c.window_end} {tz.split('/').pop().replace('_', ' ')}{c.weekdays_only ? ', weekdays' : ''}{c.filter?.list ? ` · list: ${c.filter.list}` : ''}{process.env.RESEND_API_KEY ? '' : ' · dry run, nothing is really sent'}</p>
        </div>
        <CampaignControls id={c.id} status={c.status} />
      </div>

      {c.status === 'paused' && <div className="cd" role="alert" style={{ borderColor: 'rgba(227,178,107,.6)', color: '#E8BE7F' }}>{c.pause_reason || 'Campaign paused.'}</div>}
      {stats.bounced > 0 && <div className="cd" role="alert" style={{ color: '#E8BE7F' }}>{stats.bounced} of {stats.sent} emails bounced ({((stats.bounced / stats.sent) * 100).toFixed(1)}%). Bounces won’t pause this campaign. Permanently bounced addresses are blocked from future sends.</div>}

      {stalled && <div className="cd" role="alert" style={{ borderColor: 'rgba(255,138,138,.6)', color: '#ff9d9d' }}>The scheduler hasn’t checked in{beat ? ` for ${Math.round(beat.age / 60)} min` : ' yet'}, so nothing is being sent. Restart the app, and make sure WORKER is not set to off.</div>}

      <div className="cd" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap', padding: '12px 18px' }}>
        <GapControl key={`${c.id}:${c.gap_minutes}`} id={c.id} gap={c.gap_minutes} auto={autoGap} />
        <span className="sub">{nextText}{daily < limit ? ` · only ${daily} of your ${limit} a day fit (gap or mailbox limit)` : ''}{forecast ? ` · finishes about ${niceDate(forecast.last)}` : ''}</span>
      </div>

      <div className="gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(200px,100%),1fr))' }}>
        <div className="cd"><div className="mo">Sent today</div><div className="sf" style={num}>{today.n}<span style={{ color: '#6f6d79', fontSize: 26 }}> / {limit}</span></div><div className="bar" style={{ marginTop: 12 }}><i style={{ width: `${pct}%` }} /></div><div className="sub" style={{ marginTop: 8 }}>{Math.max(0, limit - today.n)} left today</div></div>
        <div className="cd"><div className="mo">In queue</div><div className="sf" style={num}>{stats.queued.toLocaleString()}</div><div style={hint}>{stats.queued ? `About ${done} sending day${done === 1 ? '' : 's'} left at this pace` : 'Queue is empty'}</div></div>
        <div className="cd"><div className="mo">Replies</div><div className="sf" style={num}>{stats.replied}</div><div style={hint}>{stats.sent ? `${((stats.replied / stats.sent) * 100).toFixed(1)}% of sent` : 'None sent yet'}</div></div>
        <div className="cd"><div className="mo">Bounced</div><div className="sf" style={num}>{stats.bounced}</div><div style={hint}>{stats.failed} failed · {stats.skipped} skipped · {stats.unsub} unsubscribed</div></div>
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
                <div style={{ minWidth: 0 }}><b style={{ fontWeight: 500 }}>{a.name}</b> {reply ? 'replied' : bounced || a.status === 'failed' ? a.status : a.status === 'dry_run' ? 'dry run' : 'sent'}<div className="sub" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.subject}</div></div>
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
