import Shell from '@/components/dashboard/Shell';
import { requireUser } from '@/lib/auth/session';
import { one } from '@/lib/db';
import { mailboxIdsFor } from '@/lib/access';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }) {
  const user = await requireUser();
  const ids = await mailboxIdsFor(user);
  const scope = user.role === 'admin' ? 'true' : 'm.mailbox_id = any($1::uuid[])';
  const r = await one(
    `select count(*)::int n from leads l where l.unread and not l.archived
       and exists (select 1 from messages m where m.lead_id = l.id and m.direction = 'in' and ${scope})`,
    user.role === 'admin' ? [] : [ids],
  );
  return <Shell user={{ name: user.name, role: user.role }} unread={r.n}>{children}</Shell>;
}
