import { requireUser } from '@/lib/auth/session';
import { query } from '@/lib/db';
import { mailboxIdsFor } from '@/lib/access';
import NewCampaignForm from '@/components/dashboard/NewCampaignForm';

export const metadata = { title: 'New campaign' };
export const dynamic = 'force-dynamic';

export default async function NewCampaignPage() {
  const me = await requireUser();
  const ids = await mailboxIdsFor(me);
  const [{ rows: boxes }, ready] = await Promise.all([
    query('select id, address, display_name, daily_limit from mailboxes where id = any($1::uuid[]) and not receive_only order by address', [ids]),
    query(`select count(*)::int n, count(*) filter (where l.tier = 'A')::int a, count(*) filter (where l.tier = 'B')::int b from leads l
           where l.status = 'new' and l.email is not null
             and not exists (select 1 from campaign_leads x where x.lead_id = l.id and x.status in ('queued','sending','sent'))`),
  ]);
  return <NewCampaignForm boxes={boxes} ready={ready.rows[0]} dryRun={!process.env.RESEND_API_KEY} />;
}
