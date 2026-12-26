import { resend, resendConfigured } from './client';

export const fromHeader = (m) => (m.display_name ? `${m.display_name.replace(/["<>]/g, '')} <${m.address}>` : m.address);

// Sends one email through Resend. Without RESEND_API_KEY it runs as a dry run: nothing leaves the server,
// and the result is marked so the dashboard can show it.
// Returns { id, dry } or { error, retry } (retry = worth trying again later).
export async function sendOne({ mailbox, to, subject, html, text, headers, idempotencyKey }) {
  if (!resendConfigured()) {
    console.log(`[mail:dry-run] ${mailbox.address} -> ${to} | ${subject}`);
    return { id: `dry_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, dry: true };
  }
  try {
    const { data, error } = await resend().emails.send(
      { from: fromHeader(mailbox), to, subject, html, text, replyTo: mailbox.reply_to || mailbox.address, headers },
      idempotencyKey ? { idempotencyKey } : undefined,
    );
    if (error) {
      const code = error.statusCode || 0;
      const quota = ['daily_quota_exceeded', 'monthly_quota_exceeded', 'run_quota_exceeded'].includes(error.name);
      return { error: `${error.name || 'error'}: ${error.message}`, retry: code === 429 || code >= 500 || !code, quota };
    }
    return { id: data.id };
  } catch (e) {
    return { error: e.message, retry: true };
  }
}
