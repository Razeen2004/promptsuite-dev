import { NextResponse } from 'next/server';
import { verifyUnsubToken } from '@/lib/mail/unsub';
import { suppressLead } from '@/lib/leads/suppress';

async function handle(token) {
  const id = verifyUnsubToken(token);
  if (!id) return false;
  await suppressLead(id, 'unsubscribed', 'unsubscribed');
  return true;
}

// One-click unsubscribe from mail apps (RFC 8058): the app POSTs to the List-Unsubscribe URL.
export async function POST(req) {
  const t = new URL(req.url).searchParams.get('t') || (await req.formData().catch(() => null))?.get('t');
  return (await handle(t)) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Invalid link' }, { status: 400 });
}
