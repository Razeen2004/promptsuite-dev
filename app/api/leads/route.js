import { NextResponse } from 'next/server';
import { query, one } from '@/lib/db';
import { getUser } from '@/lib/auth/session';
import { leadFilter } from '@/lib/leads/filter';

const bad = (error, status = 422) => NextResponse.json({ error }, { status });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Deletes contacts and their email history: either the ticked ones ({ids}) or everything matching the filters
// ({filter, expect}). Unsubscribed and bounced addresses stay blocked even after deletion.
export async function DELETE(req) {
  const user = await getUser();
  if (!user) return bad('Not signed in', 401);
  if (user.role !== 'admin') return bad('Admins only', 403);
  const b = await req.json().catch(() => ({}));

  let ids;
  if (Array.isArray(b.ids)) {
    ids = b.ids.filter((i) => UUID.test(i));
  } else if (b.filter && typeof b.filter === 'object') {
    const { sql, values } = leadFilter(b.filter).build();
    const n = (await one(`select count(*)::int n from leads l ${sql}`, values)).n;
    // Refuse if the list changed since the person saw it.
    if (n !== b.expect) return bad(`The list changed: ${n} contacts match now. Check and try again.`, 409);
    ids = (await query(`select l.id from leads l ${sql}`, values)).rows.map((r) => r.id);
  }
  if (!ids?.length) return bad('Nothing selected.');

  await query('delete from messages where lead_id = any($1::uuid[])', [ids]);
  const r = await query('delete from leads where id = any($1::uuid[]) returning id', [ids]);
  return NextResponse.json({ ok: true, deleted: r.rows.length });
}
