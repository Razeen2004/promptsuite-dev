import { NextResponse } from 'next/server';
import { one, query } from '@/lib/db';
import { getUser } from '@/lib/auth/session';
import { mailboxIdsFor } from '@/lib/access';
import { ISSUES } from '@/lib/leads/classify';
import { validTimezone } from '@/lib/send/schedule';

const bad = (error, status = 422) => NextResponse.json({ error }, { status });
// Minutes between emails: empty means automatic.
const gap = (v) => (v === '' || v == null ? null : Number.isInteger(Number(v)) && Number(v) >= 1 && Number(v) <= 1440 ? Number(v) : undefined);
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function POST(req) {
  const user = await getUser();
  if (!user) return bad('Not signed in', 401);
  const b = await req.json().catch(() => ({}));

  const name = String(b.name || '').trim();
  if (!name) return bad('Give the campaign a name.');
  if (!(await mailboxIdsFor(user)).includes(b.mailboxId)) return bad('Choose one of your mailboxes.');
  if ((await one('select receive_only from mailboxes where id = $1', [b.mailboxId]))?.receive_only) return bad('That mailbox is receive-only.');
  const daily = parseInt(b.dailyLimit);
  if (!(daily >= 1 && daily <= 500)) return bad('Daily limit must be between 1 and 500.');
  if (!TIME.test(b.windowStart) || !TIME.test(b.windowEnd) || b.windowStart >= b.windowEnd) return bad('Send window must start before it ends (HH:MM).');
  const gapMinutes = gap(b.gapMinutes);
  if (gapMinutes === undefined) return bad('Gap must be a whole number of minutes from 1 to 1440, or empty.');
  const timezone = String(b.timezone || 'Asia/Karachi');
  if (!validTimezone(timezone)) return bad('Unknown time zone.');
  const startOn = b.startOn ? String(b.startOn) : null;
  if (startOn && !(/^\d{4}-\d{2}-\d{2}$/.test(startOn) && !Number.isNaN(Date.parse(startOn)))) return bad('Start date is not valid.');
  const list = String(b.list || '');
  const issues = (Array.isArray(b.issues) ? b.issues : []).filter((i) => ISSUES.includes(i));
  const tier = ['A', 'B'].includes(b.tier) ? b.tier : null;
  const max = Math.min(parseInt(b.maxLeads) || 5000, 5000);

  const c = await one(
    `insert into campaigns (name, mailbox_id, daily_limit, window_start, window_end, timezone, created_by, filter, gap_minutes, weekdays_only, start_on)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id`,
    [name, b.mailboxId, daily, b.windowStart, b.windowEnd, timezone, user.id, JSON.stringify({ issues, tier, list }), gapMinutes, b.weekdaysOnly === true, startOn],
  );

  // Pick leads: have an email, never contacted, not suppressed, not already waiting in another campaign.
  const params = [c.id, max];
  let extra = '';
  if (issues.length) { params.push(issues); extra += ` and l.issues && $${params.length}::text[]`; }
  if (list) { params.push(list); extra += ` and l.source = $${params.length}`; }
  if (tier) { params.push(tier); extra += ` and l.tier = $${params.length}`; }
  const ins = await query(
    `insert into campaign_leads (campaign_id, lead_id)
     select $1, l.id from leads l
     where l.status = 'new' and l.email is not null
       and not exists (select 1 from suppressions s where s.email = lower(l.email))
       and not exists (select 1 from campaign_leads x where x.lead_id = l.id and x.status in ('queued','sending','sent'))
       ${extra}
     order by l.score desc nulls last, l.created_at limit $2
     returning lead_id`,
    params,
  );
  return NextResponse.json({ ok: true, id: c.id, leads: ins.rows.length });
}

export async function PATCH(req) {
  const user = await getUser();
  if (!user) return bad('Not signed in', 401);
  const b = await req.json().catch(() => ({}));
  const c = await one('select * from campaigns where id = $1', [b.id]);
  if (!c) return bad('Campaign not found', 404);
  if (user.role !== 'admin' && !(await mailboxIdsFor(user)).includes(c.mailbox_id)) return bad('Not allowed', 403);

  if (b.action === 'start' || b.action === 'resume') {
    await query(
      `update campaigns set status = 'running', next_send_at = null, pause_reason = null,
         resumed_at = case when $2 then now() else resumed_at end where id = $1`, [c.id, b.action === 'resume']);
  } else if (b.action === 'gap') {
    const minutes = gap(b.gapMinutes);
    if (minutes === undefined) return bad('Gap must be a whole number of minutes from 1 to 1440, or empty.');
    // Re-time the next email from the last one sent, so a change takes effect straight away.
    await query(
      `update campaigns set gap_minutes = $2,
         next_send_at = (select max(sent_at) from campaign_leads where campaign_id = $1) + make_interval(mins => $2)
       where id = $1`, [c.id, minutes]);
  } else if (b.action === 'pause') {
    await query("update campaigns set status = 'paused', pause_reason = 'Paused by you.' where id = $1", [c.id]);
  } else if (b.action === 'delete') {
    if (c.status === 'running') return bad('Pause the campaign before deleting it.');
    await query('delete from campaigns where id = $1', [c.id]);
  } else return bad('Unknown action');
  return NextResponse.json({ ok: true });
}
