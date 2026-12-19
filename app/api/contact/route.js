import { NextResponse } from 'next/server';
import { validate } from '@/lib/contact';

// TODO: deliver the enquiry (email provider, CRM webhook, etc.). For now it is validated and logged.
export async function POST(req) {
  let data;
  try { data = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }); }
  if (data.website) return NextResponse.json({ ok: true }); // honeypot
  const errors = validate(data);
  if (Object.keys(errors).length) return NextResponse.json({ errors }, { status: 422 });
  console.log('[contact]', { name: data.name, email: data.email, company: data.company, services: data.services, budget: data.budget });
  return NextResponse.json({ ok: true });
}
