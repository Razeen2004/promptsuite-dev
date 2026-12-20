import { NextResponse } from 'next/server';
import { one, query } from '@/lib/db';
import { getUser } from '@/lib/auth/session';
import { hashPassword, passwordProblem } from '@/lib/auth/password';
import { isEmail } from '@/lib/leads/classify';

async function admin() {
  const u = await getUser();
  return u?.role === 'admin' ? u : null;
}

export async function POST(req) {
  if (!(await admin())) return NextResponse.json({ error: 'Admins only' }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const name = String(b.name || '').trim();
  const email = String(b.email || '').trim().toLowerCase();
  const role = b.role === 'admin' ? 'admin' : 'member';
  if (!name) return NextResponse.json({ error: 'Enter a name.' }, { status: 422 });
  if (!isEmail(email)) return NextResponse.json({ error: 'Enter a valid email.' }, { status: 422 });
  const problem = passwordProblem(b.password);
  if (problem) return NextResponse.json({ error: problem }, { status: 422 });
  if (await one('select 1 from users where lower(email) = $1', [email])) return NextResponse.json({ error: 'A user with that email already exists.' }, { status: 409 });

  const user = await one(
    'insert into users (email, name, password_hash, role) values ($1,$2,$3,$4) returning id, email, name, role',
    [email, name, await hashPassword(b.password), role],
  );
  return NextResponse.json({ ok: true, user });
}

// Activate / deactivate a user, or change their role.
export async function PATCH(req) {
  const me = await admin();
  if (!me) return NextResponse.json({ error: 'Admins only' }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  if (b.id === me.id) return NextResponse.json({ error: 'You can’t change your own access.' }, { status: 422 });
  if (typeof b.active === 'boolean') {
    await query('update users set active = $1 where id = $2', [b.active, b.id]);
    if (!b.active) await query('delete from sessions where user_id = $1', [b.id]);
  }
  if (b.role === 'admin' || b.role === 'member') await query('update users set role = $1 where id = $2', [b.role, b.id]);
  return NextResponse.json({ ok: true });
}
