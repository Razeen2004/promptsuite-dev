import { query, one } from '@/lib/db';
import { buildEmail } from '@/lib/mail/templates';
import { sendOne } from '@/lib/mail/outbound';
import { unsubPage, unsubOneClick, interestPage } from '@/lib/mail/unsub';
import { canSend, localNow, rulesOf, toMin } from './schedule';


// ---- one campaign ------------------------------------------------------------------------------
async function sentToday(campaignId, tz, date) {
  const r = await one(
    "select count(*)::int n from campaign_leads where campaign_id = $1 and status = 'sent' and (sent_at at time zone $2)::date = $3::date",
    [campaignId, tz, date],
  );
  return r.n;
}

async function mailboxToday(mailboxId, tz, date) {
  const r = await one(
    "select count(*)::int n from messages where mailbox_id = $1 and direction = 'out' and status <> 'note' and (created_at at time zone $2)::date = $3::date",
    [mailboxId, tz, date],
  );
  return r.n;
}

// Pause the campaign if the bounce rate is too high (needs 20+ sends before it judges). After someone presses
// Resume it judges only what was sent since, otherwise the old bounces would pause it again straight away.
async function bounceGuard(c) {
  const r = await one(
    `select count(*) filter (where cl.status = 'sent')::int sent, count(*) filter (where l.status = 'bounced')::int bounced
     from campaign_leads cl join leads l on l.id = cl.lead_id
     where cl.campaign_id = $1 and ($2::timestamptz is null or cl.sent_at > $2)`,
    [c.id, c.resumed_at],
  );
  if (r.sent >= 20 && (r.bounced / r.sent) * 100 > Number(c.pause_bounce_rate)) {
    const why = `Stopped for safety: ${r.bounced} of ${r.sent} emails bounced (the limit is ${c.pause_bounce_rate}%). Check the addresses before you resume.`;
    await query("update campaigns set status = 'paused', pause_reason = $2 where id = $1", [c.id, why]);
    console.warn(`[engine] paused "${c.name}": bounce rate ${(r.bounced / r.sent * 100).toFixed(1)}% is over ${c.pause_bounce_rate}%`);
    return true;
  }
  return false;
}

async function runCampaign(c, now = new Date()) {
  if (!canSend(rulesOf(c), now)) return 'outside-window';
  if (c.next_send_at && new Date(c.next_send_at) > now) return 'waiting';

  const { date } = localNow(c.timezone, now);
  const limit = Math.min(c.daily_limit, c.mailbox_limit);
  const [done, boxDone] = await Promise.all([sentToday(c.id, c.timezone, date), mailboxToday(c.mailbox_id, c.timezone, date)]);
  if (done >= limit || boxDone >= c.mailbox_limit) return 'daily-cap';
  if (await bounceGuard(c)) return 'paused';

  // Give back rows stuck "sending" after a crash (idempotency key stops a real double send).
  await query("update campaign_leads set status = 'queued' where campaign_id = $1 and status = 'sending' and claimed_at < now() - interval '10 minutes'", [c.id]);

  const claimed = await one(
    `update campaign_leads set status = 'sending', claimed_at = now(), attempts = attempts + 1
     where (campaign_id, lead_id) = (
       select cl.campaign_id, cl.lead_id from campaign_leads cl join leads l on l.id = cl.lead_id
       where cl.campaign_id = $1 and cl.status = 'queued' and l.email is not null and l.status in ('new','queued')
       order by l.score desc nulls last, l.created_at limit 1 for update of cl skip locked)
     returning lead_id, attempts`,
    [c.id],
  );
  if (!claimed) {
    const left = await one("select count(*)::int n from campaign_leads where campaign_id = $1 and status in ('queued','sending')", [c.id]);
    if (left.n === 0) await query("update campaigns set status = 'done' where id = $1", [c.id]);
    return 'empty';
  }

  const lead = await one('select * from leads where id = $1', [claimed.lead_id]);
  const skip = async (why) => { await query("update campaign_leads set status = 'skipped', last_error = $3 where campaign_id = $1 and lead_id = $2", [c.id, lead.id, why]); return 'skipped'; };
  if (await one('select 1 from suppressions where email = $1', [lead.email])) return skip('suppressed');

  const mailbox = { address: c.address, display_name: c.display_name, reply_to: c.reply_to };
  const mail = buildEmail({
    lead, mailbox,
    unsubUrl: unsubPage(lead.id),
    interestUrl: interestPage(lead.id),
    address: process.env.MAIL_ADDRESS || '',
    bookUrl: process.env.BOOK_URL || undefined,
  });

  const res = await sendOne({
    mailbox, to: lead.email, subject: mail.subject, html: mail.html, text: mail.text,
    idempotencyKey: `${c.id}:${lead.id}`,
    headers: { 'List-Unsubscribe': `<${unsubOneClick(lead.id)}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  });

  const gapMs = ((toMin(c.window_end) - toMin(c.window_start)) * 60 * 1000) / Math.max(1, limit);
  // A gap chosen by the user is used exactly; otherwise spread over the window with a random wobble.
  const next = new Date(Date.now() + (c.gap_minutes ? c.gap_minutes * 60000 : gapMs * (0.75 + Math.random() * 0.5)));

  if (res.error) {
    console.warn(`[engine] send failed for ${lead.email}: ${res.error}`);
    const giveUp = !res.retry || claimed.attempts >= 3;
    await query('update campaign_leads set status = $3, last_error = $4 where campaign_id = $1 and lead_id = $2', [c.id, lead.id, giveUp ? 'failed' : 'queued', res.error]);
    if (res.quota) await query("update campaigns set status = 'paused', pause_reason = $2 where id = $1", [c.id, `Resend refused to send because a sending limit was reached (${res.error}). Resume when the limit resets.`]);
    await query('update campaigns set next_send_at = $2 where id = $1', [c.id, new Date(Date.now() + (res.retry ? 2 * 60 * 1000 : 0))]);
    return 'error';
  }

  await query("update campaign_leads set status = 'sent', sent_at = now(), template_key = $3, last_error = null where campaign_id = $1 and lead_id = $2", [c.id, lead.id, mail.key]);
  await query(
    `insert into messages (lead_id, campaign_id, mailbox_id, direction, from_address, to_address, subject, html, body_text, resend_id, status, folder, template_key)
     values ($1,$2,$3,'out',$4,$5,$6,$7,$8,$9,$10,'sent',$11)`,
    [lead.id, c.id, c.mailbox_id, c.address, lead.email, mail.subject, mail.html, mail.text, res.id, res.dry ? 'dry_run' : 'sent', mail.key],
  );
  await query("update leads set status = 'sent', stage = case when stage = 'Lead' then 'Contacted' else stage end, last_activity_at = now() where id = $1 and status in ('new','queued')", [lead.id]);
  await query('update campaigns set next_send_at = $2 where id = $1', [c.id, next]);
  console.log(`[engine] ${res.dry ? 'dry-run ' : ''}sent "${mail.subject}" to ${lead.email} (${done + 1}/${limit})`);
  return 'sent';
}

// ---- tick: called every minute ----------------------------------------------------------------
let busy = false;
export async function tick() {
  if (busy) return;
  busy = true;
  try {
    // Heartbeat: the dashboard warns if this stops, so a silent scheduler is noticed.
    await query('insert into worker_state (id, ticked_at) values (1, now()) on conflict (id) do update set ticked_at = now()');
    const { rows } = await query(
      `select c.*, to_char(c.start_on, 'YYYY-MM-DD') as start_date, m.address, m.display_name, m.reply_to, m.daily_limit as mailbox_limit
       from campaigns c join mailboxes m on m.id = c.mailbox_id where c.status = 'running'`,
    );
    for (const c of rows) {
      try { await runCampaign(c); } catch (e) { console.error(`[engine] campaign "${c.name}" failed:`, e); }
    }
  } catch (e) {
    console.error('[engine] tick failed:', e);
  } finally {
    busy = false;
  }
}

export { runCampaign };
