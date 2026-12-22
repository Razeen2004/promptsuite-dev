import { query, one } from '@/lib/db';
import { resend } from '@/lib/mail/client';
import { sendOne } from '@/lib/mail/outbound';
import { suppressLead, cancelQueued } from '@/lib/leads/suppress';
import { guessFirstName } from '@/lib/leads/classify';

// "Name <a@b.com>" -> { name, email }
export function parseAddress(s) {
  const m = String(s || '').match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
  const email = (m ? m[2] : String(s || '')).trim().toLowerCase();
  return { name: (m?.[1] || '').trim(), email };
}

const AUTO = /^(automatic reply|auto[- ]?reply|out of office|undeliverable|delivery status|mail delivery)/i;

// A new email arrived at one of our addresses (Resend "email.received" webhook).
export async function handleInbound(data) {
  // Already stored, or handled before (so deleting a contact doesn't bring their old mail back).
  if (await one('select 1 from messages where resend_id = $1 union all select 1 from inbound_seen where resend_id = $1', [data.email_id])) return;

  // Resend's event only has headers; fetch the body.
  let full = null;
  try {
    const r = await resend().emails.receiving.get(data.email_id);
    full = r.data || null;
  } catch (e) { console.error('[inbound] could not fetch email body:', e.message); }

  const from = parseAddress(data.from);
  const toList = [...(data.received_for || []), ...(data.to || [])].map((a) => parseAddress(a).email);
  const mailbox = await one('select id, address, display_name, reply_to, forward_to from mailboxes where lower(address) = any($1) or lower(reply_to) = any($1) limit 1', [toList]);

  let lead = await one('select id from leads where lower(email) = $1', [from.email]);
  if (!lead) {
    lead = await one(
      `insert into leads (dedupe_key, name, first_name, email, status, source) values ($1,$2,$3,$1,'replied','inbound')
       on conflict (dedupe_key) do update set email = excluded.email returning id`,
      [from.email, from.name || from.email, guessFirstName(from.email)],
    );
  }

  const subject = data.subject || full?.subject || '(no subject)';
  const auto = AUTO.test(subject);
  // The webhook and the 30-second check can see the same email at once; only one of them carries on.
  const stored = await query(
    `insert into messages (lead_id, mailbox_id, direction, from_address, to_address, subject, html, body_text, resend_id, message_id, in_reply_to, status, folder)
     values ($1,$2,'in',$3,$4,$5,$6,$7,$8,$9,$10,'received','inbox') on conflict do nothing returning id`,
    [lead.id, mailbox?.id || null, from.email, toList[0] || null, subject, full?.html || null, full?.text || null,
      data.email_id, data.message_id || full?.message_id || null, full?.headers?.['in-reply-to'] || null],
  );
  if (!stored.rows.length) return;

  await query('insert into inbound_seen (resend_id) values ($1) on conflict do nothing', [data.email_id]);

  // A reply (even an auto-reply) means we stop emailing them.
  await query(
    `update leads set status = case when status in ('unsubscribed','bounced') then status else 'replied' end,
       stage = case when stage = 'Lead' then $2 else stage end, unread = true, archived = false, last_activity_at = now() where id = $1`,
    [lead.id, auto ? 'Auto-reply' : 'Replied'],
  );
  await cancelQueued(lead.id, 'replied');
  await forwardCopy(mailbox, from.email, subject, full);
}

// Sends a copy of incoming mail to the mailbox's "forward to" address. Never to one of our own addresses (mail loop).
async function forwardCopy(mailbox, from, subject, full) {
  const to = mailbox?.forward_to?.trim().toLowerCase();
  if (!to || to === from) return;
  if (await one('select 1 from mailboxes where lower(address) = $1 or lower(reply_to) = $1', [to])) return;
  const text = `From: ${from}\n\n${full?.text || '(open the dashboard inbox to read this message)'}`;
  const res = await sendOne({ mailbox, to, subject: `Fwd: ${subject}`, text, idempotencyKey: `fwd:${mailbox.id}:${full?.id || Date.now()}` });
  if (res.error) console.error('[inbound] forward failed:', res.error);
}

// Delivery events for emails we sent.
export async function handleDelivery(type, data) {
  const msg = await one('select id, lead_id from messages where resend_id = $1', [data.email_id]);
  if (type === 'email.delivered' && msg) await query("update messages set status = 'delivered' where id = $1 and status in ('sent')", [msg.id]);
  if (!msg) return;

  if (type === 'email.bounced') {
    await query("update messages set status = 'bounced' where id = $1", [msg.id]);
    const permanent = (data.bounce?.type || 'Permanent') !== 'Transient'; // soft bounces may succeed later
    if (permanent) await suppressLead(msg.lead_id, 'bounced', 'bounced');
  }
  if (type === 'email.complained') {
    await query("update messages set status = 'complained' where id = $1", [msg.id]);
    await suppressLead(msg.lead_id, 'unsubscribed', 'complaint');
  }
  if (type === 'email.failed' || type === 'email.suppressed') {
    await query("update messages set status = 'failed' where id = $1", [msg.id]);
  }
}
