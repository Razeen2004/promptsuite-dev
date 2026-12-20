import { NextResponse } from 'next/server';
import { one, query } from '@/lib/db';
import { hashPassword, passwordProblem, sha256 } from '@/lib/auth/password';

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }); }
  const problem = passwordProblem(body.password);
  if (problem) return NextResponse.json({ error: problem }, { status: 422 });

  const row = await one(
    'select user_id from password_resets where token_hash = $1 and used_at is null and expires_at > now()',
    [sha256(String(body.token || ''))],
  );
  if (!row) return NextResponse.json({ error: 'This link has expired. Request a new one.' }, { status: 410 });

  await query('update users set password_hash = $1 where id = $2', [await hashPassword(body.password), row.user_id]);
  await query('update password_resets set used_at = now() where token_hash = $1', [sha256(body.token)]);
  await query('delete from sessions where user_id = $1', [row.user_id]); // sign out everywhere
  return NextResponse.json({ ok: true });
}
