import { Resolver } from 'node:dns/promises';
import { isEmail } from '../leads/classify';

// DNS can rule out some domains, but cannot confirm an individual mailbox.
// On resolver outages, leave delivery to the provider.
export async function domainProblem(email, dns = new Resolver({ timeout: 1500, tries: 2 })) {
  if (!isEmail(email)) return 'Invalid email address';
  const domain = email.split('@').pop();
  try {
    const mx = await dns.resolveMx(domain);
    if (mx.length) return mx.some(m => m.exchange && m.exchange !== '.') ? null : 'Domain rejects email';
  } catch (e) {
    if (e.code === 'ENOTFOUND') return 'Domain does not exist';
    if (e.code !== 'ENODATA') return null;
  }

  // Without explicit MX records, SMTP falls back to the host address.
  const hosts = await Promise.allSettled([dns.resolve4(domain), dns.resolve6(domain)]);
  return hosts.every(r => r.status === 'rejected' && ['ENODATA', 'ENOTFOUND'].includes(r.reason.code))
    ? 'Domain has no mail route' : null;
}
