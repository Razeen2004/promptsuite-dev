import MailboxesView from '@/components/dashboard/MailboxesView';
import { requireUser } from '@/lib/auth/session';
import { query } from '@/lib/db';

export const metadata = { title: 'Mailboxes' };
export const dynamic = 'force-dynamic';

export default async function MailboxesPage() {
  const me = await requireUser();
  const [{ rows: boxes }, { rows: users }] = await Promise.all([
    query(
      `select m.id, m.address, m.display_name, m.forward_to, m.reply_to, m.receive_only, m.daily_limit, m.user_id, u.name as user_name,
         (select count(*)::int from messages x where x.mailbox_id = m.id and x.direction = 'out' and x.status <> 'note' and x.created_at >= date_trunc('day', now())) as sent_today
       from mailboxes m left join users u on u.id = m.user_id ${me.role === 'admin' ? '' : 'where m.user_id = $1'} order by m.address`,
      me.role === 'admin' ? [] : [me.id],
    ),
    me.role === 'admin' ? query('select id, name, email from users where active order by name') : Promise.resolve({ rows: [] }),
  ]);
  return <MailboxesView boxes={boxes} users={users} isAdmin={me.role === 'admin'} />;
}
