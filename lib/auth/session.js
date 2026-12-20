import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { query, one } from '@/lib/db';
import { newToken, sha256 } from './password';

export const COOKIE = 'ps_session';
const DAYS = 30;

const secure = () => (process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : process.env.NODE_ENV === 'production');

export async function createSession(userId, remember = true) {
  const token = newToken();
  const days = remember ? DAYS : 1;
  const expires = new Date(Date.now() + days * 864e5);
  await query('insert into sessions (user_id, token_hash, expires_at) values ($1,$2,$3)', [userId, sha256(token), expires]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: secure(), path: '/', ...(remember ? { expires } : {}) });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await query('delete from sessions where token_hash = $1', [sha256(token)]);
  jar.delete(COOKIE);
}

// Returns the signed-in user or null. Safe to call from route handlers and server components.
export async function getUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return one(
    `select u.id, u.email, u.name, u.role from sessions s join users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now() and u.active`,
    [sha256(token)],
  );
}

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect('/login');
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== 'admin') redirect('/dashboard');
  return user;
}
