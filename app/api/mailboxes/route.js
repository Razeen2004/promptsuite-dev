import { NextResponse } from 'next/server';
import { one, query } from '@/lib/db';
import { getUser } from '@/lib/auth/session';
import { isEmail } from '@/lib/leads/classify';

const bad = (error, status = 422) => NextResponse.json({ error }, { status });

async function admin() {
  const u = await getUser();
  return u?.role === 'admin' ? u : null;
}

export async function POST(req) {
  if (!(await admin())) return bad('Admins only', 403);
  const b = await req.json().catch(() => ({}));
  const address = String(b.address || '').trim().toLowerCase();
  if (!isEmail(address)) return bad('Enter a valid email address.');
  if (b.forwardTo && !isEmail(b.forwardTo)) return bad('Forwarding address is not valid.');
  if (b.replyTo && !isEmail(b.replyTo)) return bad('Reply address is not valid.');
  if (await one('select 1 from mailboxes where lower(address) = $1', [address])) return bad('That address already exists.', 409);
  const limit = Math.min(Math.max(parseInt(b.dailyLimit) || 80, 1), 500);
  const m = await one(
    `insert into mailboxes (address, display_name, user_id, forward_to, receive_only, daily_limit, keep_archive, reply_to)
     values ($1,$2,$3,$4,$5,$6,$7,$8) returning id`,
    [address, String(b.displayName || '').trim(), b.userId || null, b.forwardTo ? String(b.forwardTo).trim() : null, !!b.receiveOnly, limit, b.keepArchive !== false, b.replyTo ? String(b.replyTo).trim().toLowerCase() : null],
  );
  return NextResponse.json({ ok: true, id: m.id });
}

// Assign (or unassign) a mailbox to a user, or delete it.
export async function PATCH(req) {
  if (!(await admin())) return bad('Admins only', 403);
  const b = await req.json().catch(() => ({}));
  if (b.action === 'delete') await query('delete from mailboxes where id = $1', [b.id]);
  else if (b.action === 'replyTo') {
    const to = String(b.replyTo || '').trim().toLowerCase();
    if (to && !isEmail(to)) return bad('Reply address is not valid.');
    await query('update mailboxes set reply_to = $2 where id = $1', [b.id, to || null]);
  } else await query('update mailboxes set user_id = $2 where id = $1', [b.id, b.userId || null]);
  return NextResponse.json({ ok: true });
}
