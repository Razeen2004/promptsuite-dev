import { NextResponse } from 'next/server';
import { one, query } from '@/lib/db';
import { newToken, sha256 } from '@/lib/auth/password';
import { sendMail } from '@/lib/mail/send';

// Always answers the same way so it can't be used to discover which emails have accounts.
export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: true }); }
  const email = String(body.email || '').trim().toLowerCase();
  const user = email ? await one('select id, name, email from users where lower(email) = $1 and active', [email]) : null;
  if (user) {
    const token = newToken();
    await query('insert into password_resets (token_hash, user_id, expires_at) values ($1,$2,$3)', [sha256(token), user.id, new Date(Date.now() + 30 * 60 * 1000)]);
    const base = process.env.APP_URL || new URL(req.url).origin;
    const link = `${base}/reset-password?token=${token}`;
    await sendMail({
      to: user.email,
      subject: 'Reset your PromptSuite password',
      text: `Hi ${user.name},\n\nUse this link to choose a new password. It expires in 30 minutes:\n${link}\n\nIf you didn't ask for this, ignore this email.`,
    });
  }
  return NextResponse.json({ ok: true });
}
