import { query } from '@/lib/db';

// Stops all future emails to a lead: marks them, records the address in the suppression list, and
// cancels anything still waiting in a campaign queue.
export async function suppressLead(leadId, status, reason) {
  const { rows } = await query('update leads set status = $2, last_activity_at = now() where id = $1 returning email', [leadId, status]);
  const email = rows[0]?.email;
  if (email && reason) await query('insert into suppressions (email, reason) values ($1,$2) on conflict (email) do nothing', [email.toLowerCase(), reason]);
  await cancelQueued(leadId, reason || status);
}

export const cancelQueued = (leadId, why) =>
  query("update campaign_leads set status = 'skipped', last_error = $2 where lead_id = $1 and status in ('queued','sending')", [leadId, why]);
