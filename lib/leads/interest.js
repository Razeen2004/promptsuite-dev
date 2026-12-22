import { query, one } from '@/lib/db';
import { cancelQueued } from './suppress';

// Someone pressed the button in our email and confirmed. It shows up in the inbox as a reply from them,
// so no mail setup is needed to hear about it.
export async function recordInterest(leadId, note) {
  const lead = await one('select id, name, email from leads where id = $1', [leadId]);
  if (!lead) return false;
  // Once a day is enough if they press it again.
  if (await one("select 1 from messages where lead_id = $1 and direction = 'in' and from_address = $2 and body_text like 'Asked for the free outline%' and created_at > now() - interval '1 day'", [lead.id, lead.email])) return true;

  const sent = await one(
    `select m.mailbox_id, m.subject, b.address from messages m left join mailboxes b on b.id = m.mailbox_id
     where m.lead_id = $1 and m.direction = 'out' and m.status <> 'note' order by m.created_at desc limit 1`, [lead.id]);
  const text = `Asked for the free outline (pressed the button in your email).${note ? `\n\nTheir message:\n${note}` : ''}`;
  await query(
    `insert into messages (lead_id, mailbox_id, direction, from_address, to_address, subject, body_text, status, folder)
     values ($1,$2,'in',$3,$4,$5,$6,'received','inbox')`,
    [lead.id, sent?.mailbox_id || null, lead.email, sent?.address || null, sent ? `Re: ${sent.subject}` : 'Asked for the free outline', text]);
  await query(
    `update leads set status = case when status in ('unsubscribed','bounced') then status else 'replied' end,
       stage = case when stage in ('Lead','Contacted','Auto-reply') then 'Replied' else stage end,
       unread = true, archived = false, last_activity_at = now() where id = $1`, [lead.id]);
  await cancelQueued(lead.id, 'replied');
  return true;
}
