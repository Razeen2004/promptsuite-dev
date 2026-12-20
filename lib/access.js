import { query } from '@/lib/db';

// Mailbox ids a user may use: admins can use all, members only the ones assigned to them.
export async function mailboxIdsFor(user) {
  const { rows } = user.role === 'admin'
    ? await query('select id from mailboxes')
    : await query('select id from mailboxes where user_id = $1', [user.id]);
  return rows.map((r) => r.id);
}
