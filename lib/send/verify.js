import { one, query } from '@/lib/db';
import { domainProblem, DNS_UNKNOWN } from './domain';

export async function verifyRecipient(id, email, refresh = false) {
  const lead = await one(`select email_check, status, exists (
    select 1 from suppressions where email = lower($2)
  ) as blocked from leads where id = $1 and email = $2`, [id, email]);
  if (!lead || lead.blocked || ['bounced', 'unsubscribed'].includes(lead.status)) {
    return { ok: false, detail: 'Address blocked' };
  }
  const last = lead.email_check;
  if (!refresh && last?.mode === 'domain' && last.email === email && !last.retry &&
      Date.now() - Date.parse(last.at) < 86400000) return last;

  const problem = await domainProblem(email);
  const result = problem
    ? { ok: false, retry: problem === DNS_UNKNOWN, detail: problem }
    : { ok: true, detail: 'Mail domain found · mailbox unconfirmed' };
  const check = { ...result, email, mode: 'domain', at: new Date().toISOString() };
  await query('update leads set email_check = $3 where id = $1 and email = $2', [id, email, JSON.stringify(check)]);
  return check;
}
