import { requireAdmin } from '@/lib/auth/session';
import { query } from '@/lib/db';
import UsersManager from '@/components/dashboard/UsersManager';

export const metadata = { title: 'Team' };
export const dynamic = 'force-dynamic';

export default async function UsersPage() {
  const me = await requireAdmin();
  const { rows } = await query(
    `select u.id, u.name, u.email, u.role, u.active,
            coalesce((select array_agg(m.address order by m.address) from mailboxes m where m.user_id = u.id), '{}') as mailboxes
     from users u order by u.created_at`,
  );
  return <UsersManager users={rows} meId={me.id} />;
}
