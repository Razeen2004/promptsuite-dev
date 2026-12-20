import Shell from '@/components/dashboard/Shell';
import { requireUser } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }) {
  const user = await requireUser();
  return <Shell user={{ name: user.name, role: user.role }}>{children}</Shell>;
}
