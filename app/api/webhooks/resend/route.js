import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { resend } from '@/lib/mail/client';
import { handleInbound, handleDelivery } from '@/lib/send/inbound';

// Resend posts events here. Set this URL in Resend -> Webhooks and copy its signing secret to RESEND_WEBHOOK_SECRET.
export async function POST(req) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: 'Webhook secret is not configured' }, { status: 503 });

  const payload = await req.text();
  let event;
  try {
    event = resend().webhooks.verify({
      payload,
      headers: { id: req.headers.get('svix-id') || '', timestamp: req.headers.get('svix-timestamp') || '', signature: req.headers.get('svix-signature') || '' },
      webhookSecret: secret,
    });
  } catch (e) {
    console.warn('[webhook] rejected:', e.message);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  await query('insert into webhook_events (type, resend_id, payload) values ($1,$2,$3)', [event.type, event.data?.email_id || null, JSON.stringify(event)]);
  try {
    if (event.type === 'email.received') await handleInbound(event.data);
    else await handleDelivery(event.type, event.data);
  } catch (e) {
    console.error('[webhook] handler failed:', e);
    return NextResponse.json({ error: 'Handler failed' }, { status: 500 }); // Resend will retry
  }
  return NextResponse.json({ ok: true });
}
