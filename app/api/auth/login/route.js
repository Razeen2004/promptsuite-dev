import { NextResponse } from 'next/server';
import { one } from '@/lib/db';
import { verifyPassword } from '@/lib/auth/password';
import { createSession } from '@/lib/auth/session';

// Simple in-memory throttle: 8 failed attempts per email+IP per 15 minutes.
const fails = new Map();
const WINDOW = 15 * 60 * 1000;
const tooMany = (k) => (fails.get(k) || []).filter((t) => Date.now() - t < WINDOW).length >= 8;
const addFail = (k) => fails.set(k, [...(fails.get(k) || []).filter((t) => Date.now() - t < WINDOW), Date.now()]);

// Fixed hash so unknown emails take as long as known ones.
const DUMMY = 'scrypt$AAAAAAAAAAAAAAAAAAAAAA==$' + Buffer.alloc(64).toString('base64');

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }); }
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (!email || !password) return NextResponse.json({ error: 'Enter your email and password.' }, { status: 422 });

  const key = `${email}|${req.headers.get('x-forwarded-for') || 'local'}`;
  if (tooMany(key)) return NextResponse.json({ error: 'Too many attempts. Try again in a few minutes.' }, { status: 429 });

  const user = await one('select id, password_hash, active from users where lower(email) = $1', [email]);
  const ok = await verifyPassword(password, user?.password_hash || DUMMY);
  if (!user || !user.active || !ok) {
    addFail(key);
    return NextResponse.json({ error: 'Incorrect email or password.' }, { status: 401 });
  }
  fails.delete(key);
  await createSession(user.id, body.remember !== false);
  return NextResponse.json({ ok: true });
}
