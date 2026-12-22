import { NextResponse } from 'next/server';
import { verifyInterestToken } from '@/lib/mail/unsub';
import { recordInterest } from '@/lib/leads/interest';

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const id = verifyInterestToken(b.token);
  if (!id || !(await recordInterest(id, String(b.note || '').trim().slice(0, 2000)))) return NextResponse.json({ error: 'Invalid link' }, { status: 400 });
  return NextResponse.json({ ok: true });
}
