import { NextResponse } from 'next/server';
import { one, query } from '@/lib/db';
import { getUser } from '@/lib/auth/session';
import { mailboxIdsFor } from '@/lib/access';
import { sendOne } from '@/lib/mail/outbound';
import { resendConfigured } from '@/lib/mail/client';
import { verifyRecipient } from '@/lib/send/verify';
import { isEmail, guessFirstName } from '@/lib/leads/classify';
import { buildCustomEmail } from '@/lib/mail/templates';
import { unsubPage, unsubOneClick } from '@/lib/mail/unsub';

const bad = (error, status = 422) => NextResponse.json({ error }, { status });
const STAGES = ['Lead', 'Contacted', 'Replied', 'Interested', 'Asked for work', 'Call requested', 'Call booked', 'Won', 'Not interested', 'Auto-reply'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Members may only act on conversations that involve one of their own mailboxes.
async function canAccess(user, leadId) {
  if (user.role === 'admin') return true;
  return !!(await one('select 1 from messages where lead_id = $1 and mailbox_id = any($2::uuid[]) limit 1', [leadId, await mailboxIdsFor(user)]));
}

// Update a thread: star, archive, unread, stage, notes.
export async function PATCH(req) {
  const user = await getUser();
  if (!user) return bad('Not signed in', 401);
  const b = await req.json().catch(() => ({}));
  const sets = []; const p = [b.id];
  const add = (col, v) => { p.push(v); sets.push(`${col} = $${p.length}`); };
  if (typeof b.starred === 'boolean') add('starred', b.starred);
  if (typeof b.archived === 'boolean') add('archived', b.archived);
  if (typeof b.unread === 'boolean') add('unread', b.unread);
  if (STAGES.includes(b.stage)) add('stage', b.stage);
  if (typeof b.notes === 'string') add('notes', b.notes.slice(0, 5000));
  if (!sets.length) return bad('Nothing to update');
  if (!(await canAccess(user, b.id))) return bad('Conversation not found', 404);
  await query(`update leads set ${sets.join(', ')} where id = $1`, p);
  return NextResponse.json({ ok: true });
}

// Send a reply / forward, or save an internal note.
export async function POST(req) {
  const user = await getUser();
  if (!user) return bad('Not signed in', 401);
  const b = await req.json().catch(() => ({}));
  const body = String(b.body || '').trim();
  if (!body) return bad('Write something first.');
  if (b.mode === 'new') return sendNew(user, b, body);
  const lead = await one('select * from leads where id = $1', [b.leadId]);
  if (!lead || !(await canAccess(user, lead.id))) return bad('Conversation not found', 404);
  const allowed = await mailboxIdsFor(user);

  const last = await one(
    "select * from messages where lead_id = $1 and direction <> 'note' and ($2::boolean or mailbox_id = any($3::uuid[])) order by created_at desc limit 1",
    [lead.id, user.role === 'admin', allowed],
  );
  const lastIn = await one(
    "select * from messages where lead_id = $1 and direction = 'in' and ($2::boolean or mailbox_id = any($3::uuid[])) order by created_at desc limit 1",
    [lead.id, user.role === 'admin', allowed],
  );

  if (b.mode === 'note') {
    await query("insert into messages (lead_id, mailbox_id, sent_by, direction, subject, body_text, status, folder) values ($1,$2,$3,'note',$4,$5,'note','inbox')", [lead.id, last?.mailbox_id || null, user.id, 'Note', body]);
    return NextResponse.json({ ok: true });
  }

  const mailboxId = [last?.mailbox_id, ...allowed].find((id) => id && allowed.includes(id));
  if (!mailboxId) return bad('You have no mailbox to send from. Ask an admin to assign one.', 403);
  const mailbox = await one('select id, address, display_name, reply_to, receive_only from mailboxes where id = $1', [mailboxId]);

  const forward = b.mode === 'forward';
  const to = forward ? String(b.to || '').trim() : lead.email;
  if (!isEmail(to)) return bad(forward ? 'Enter the address to forward to.' : 'This lead has no email address.');
  if (!forward && (await one('select 1 from suppressions where email = $1', [lead.email?.toLowerCase()]))) return bad('This person unsubscribed or bounced, so you can’t email them.', 409);

  const base = (last?.subject || '(no subject)').replace(/^((re|fwd?):\s*)+/i, '');
  const subject = forward ? `Fwd: ${base}` : `Re: ${base}`;
  const text = forward ? `${body}\n\n---------- Forwarded ----------\n${(lastIn || last)?.body_text || ''}` : body;
  const html = `<div style="font:15px/1.6 Arial,Helvetica,sans-serif;color:#111;white-space:pre-wrap">${esc(text)}</div>`;
  const refs = lastIn?.message_id ? { 'In-Reply-To': lastIn.message_id, References: lastIn.message_id } : undefined;

  const res = await sendOne({ mailbox, to, subject, html, text, headers: forward ? undefined : refs });
  if (res.error) return bad(`Could not send: ${res.error}`, 502);

  await query(
    `insert into messages (lead_id, mailbox_id, sent_by, direction, from_address, to_address, subject, html, body_text, resend_id, in_reply_to, status, folder)
     values ($1,$2,$3,'out',$4,$5,$6,$7,$8,$9,$10,$11,'sent')`,
    [lead.id, mailbox.id, user.id, mailbox.address, to, subject, html, text, res.id, lastIn?.message_id || null, res.dry ? 'dry_run' : 'sent'],
  );
  await query('update leads set last_activity_at = now(), archived = false where id = $1', [lead.id]);
  return NextResponse.json({ ok: true, dry: !!res.dry });
}

// A brand new email to anyone, from one of the user's mailboxes.
async function sendNew(user, b, body) {
  const to = String(b.to || '').trim().toLowerCase();
  const subject = String(b.subject || '').trim().slice(0, 200);
  if (!isEmail(to)) return bad('Enter a valid email address.');
  if (!subject) return bad('Add a subject.');
  if (!(await mailboxIdsFor(user)).includes(b.mailboxId)) return bad('Choose one of your mailboxes.', 403);
  const mailbox = await one('select id, address, display_name, reply_to from mailboxes where id = $1', [b.mailboxId]);
  if (await one('select 1 from suppressions where email = $1', [to])) return bad('This person unsubscribed or bounced, so you can’t email them.', 409);

  let lead = await one('select id from leads where lower(email) = $1', [to]);
  if (!lead) {
    lead = await one(
      `insert into leads (dedupe_key, name, first_name, email, status, source) values ($1,$2,$3,$1,'new','manual')
       on conflict (dedupe_key) do update set email = excluded.email returning id`,
      [to, String(b.name || '').trim().slice(0, 120) || to, guessFirstName(to)],
    );
  }

  if (resendConfigured()) {
    const check = await verifyRecipient(lead.id, to);
    if (!check.ok) return bad(check.detail, check.retry ? 503 : 422);
  }
  const mail = buildCustomEmail({ subject, body, mailbox, unsubUrl: unsubPage(lead.id), address: process.env.MAIL_ADDRESS || '', design: b.design !== false });
  const res = await sendOne({
    mailbox, to, subject, html: mail.html, text: mail.text,
    headers: { 'List-Unsubscribe': `<${unsubOneClick(lead.id)}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  });
  if (res.error) return bad(`Could not send: ${res.error}`, 502);

  await query(
    `insert into messages (lead_id, mailbox_id, sent_by, direction, from_address, to_address, subject, html, body_text, resend_id, status, folder, template_key)
     values ($1,$2,$3,'out',$4,$5,$6,$7,$8,$9,$10,'sent',$11)`,
    [lead.id, mailbox.id, user.id, mailbox.address, to, subject, mail.html, mail.text, res.id, res.dry ? 'dry_run' : 'sent', mail.key],
  );
  await query(
    `update leads set status = case when status in ('new','queued','no_email') then 'sent' else status end,
       stage = case when stage = 'Lead' then 'Contacted' else stage end, archived = false, last_activity_at = now() where id = $1`,
    [lead.id],
  );
  return NextResponse.json({ ok: true, dry: !!res.dry, leadId: lead.id });
}
