import { requireUser } from '@/lib/auth/session';
import { query } from '@/lib/db';
import { mailboxIdsFor } from '@/lib/access';
import { comboKey, ISSUE_LABEL } from '@/lib/leads/classify';
import { pickIssues } from '@/lib/mail/templates';
import NewCampaignForm from '@/components/dashboard/NewCampaignForm';

export const metadata = { title: 'New campaign' };
export const dynamic = 'force-dynamic';

export default async function NewCampaignPage() {
  const me = await requireUser();
  const ids = await mailboxIdsFor(me);
  const [{ rows: boxes }, { rows }] = await Promise.all([
    query('select id, address, display_name, daily_limit from mailboxes where id = any($1::uuid[]) and not receive_only order by address', [ids]),
    // Exactly the leads a new campaign may take, grouped so the form can preview a list without asking again.
    query(`select l.source as list, l.state, l.issues, l.tier, count(*)::int n from leads l
           where l.status = 'new' and l.email is not null
             and not exists (select 1 from suppressions s where s.email = lower(l.email))
             and not exists (select 1 from campaign_leads x where x.lead_id = l.id and x.status in ('queued','sending','sent'))
           group by 1, 2, 3, 4`),
  ]);
  const groups = rows.map((g) => {
    const key = comboKey(pickIssues(g.issues || []));
    return { ...g, list: g.list || '', label: key === 'general' ? 'General' : key.split('+').map((k) => ISSUE_LABEL[k]).join(' + ') };
  });
  return <NewCampaignForm boxes={boxes} groups={groups} dryRun={!process.env.RESEND_API_KEY} />;
}
