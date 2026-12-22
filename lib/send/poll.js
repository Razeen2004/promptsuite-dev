import { query, one } from '@/lib/db';
import { resend, resendConfigured } from '@/lib/mail/client';
import { handleInbound, parseAddress } from './inbound';

// Asks Resend for new incoming mail, so replies show up even without a webhook (and on a local machine).
// Works only for domains with receiving turned on in Resend.
let busy = false;
let lastError = '';

export async function pollReplies() {
  if (busy || !resendConfigured()) return;
  busy = true;
  try {
    const { data, error } = await resend().emails.receiving.list({ limit: 100 });
    if (error) throw new Error(error.message);
    const emails = data?.data || [];
    if (emails.length) {
      const { rows } = await query(
        `select resend_id id from inbound_seen where resend_id = any($1::text[])
         union select resend_id from messages where resend_id = any($1::text[])`,
        [emails.map((e) => e.id)],
      );
      const seen = new Set(rows.map((r) => r.id));
      for (const e of emails.reverse()) { // oldest first
        if (seen.has(e.id)) continue;
        // The Resend account may receive mail for other things; only take what is addressed to our mailboxes.
        const to = (e.to || []).map((a) => parseAddress(a).email);
        if (!(await one('select 1 from mailboxes where lower(address) = any($1) or lower(reply_to) = any($1)', [to]))) continue;
        await handleInbound({ email_id: e.id, from: e.from, to: e.to, subject: e.subject, message_id: e.message_id });
        console.log(`[inbound] new email from ${parseAddress(e.from).email}`);
      }
    }
    lastError = '';
  } catch (e) {
    if (e.message !== lastError) console.warn('[inbound] could not check for replies:', e.message); // once, not every 30s
    lastError = e.message;
  } finally {
    busy = false;
  }
}
