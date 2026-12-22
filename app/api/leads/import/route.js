import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth/session';
import { importLeadsCsv } from '@/lib/leads/import';

export const maxDuration = 120;

export async function POST(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  if (user.role !== 'admin') return NextResponse.json({ error: 'Admins only' }, { status: 403 });

  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!file || typeof file === 'string') return NextResponse.json({ error: 'Choose a CSV file.' }, { status: 422 });
  if (file.size > 20 * 1024 * 1024) return NextResponse.json({ error: 'File is too large (20 MB max).' }, { status: 413 });
  try {
    const stats = await importLeadsCsv(await file.text(), String(form.get('list') || '').trim().slice(0, 60) || file.name);
    return NextResponse.json({ ok: true, stats });
  } catch (e) {
    return NextResponse.json({ error: 'Could not read that CSV: ' + e.message }, { status: 422 });
  }
}
