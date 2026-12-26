import { Resolver } from 'node:dns/promises';
import { isEmail } from '../leads/classify';

// DNS can rule out some domains, but cannot confirm an individual mailbox.
export const DNS_UNKNOWN = 'Domain check unavailable';
export async function domainProblem(email, dns = new Resolver({ timeout: 1500, tries: 2 })) {
  if (!isEmail(email) || email.length > 254) return 'Invalid email address';
  const [local, domain] = email.split('@');
  if (local.length > 64 || /^\.|\.$|\.\.|[<>,;:"\\\[\]]/.test(local)
      || domain.split('.').some(label => !/^[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?$/u.test(label))) {
    return 'Invalid email address';
  }
  try {
    const mx = await dns.resolveMx(domain);
    if (mx.length) return mx.some(m => m.exchange && m.exchange !== '.') ? null : 'Domain rejects email';
  } catch (e) {
    if (e.code === 'ENOTFOUND') return 'Domain does not exist';
    if (e.code !== 'ENODATA') return DNS_UNKNOWN;
  }

  // Without explicit MX records, SMTP falls back to the host address.
  const hosts = await Promise.allSettled([dns.resolve4(domain), dns.resolve6(domain)]);
  if (hosts.some(r => r.status === 'fulfilled' && r.value.length)) return null;
  return hosts.every(r => r.status === 'rejected' && ['ENODATA', 'ENOTFOUND'].includes(r.reason.code))
    ? 'Domain has no mail route' : DNS_UNKNOWN;
}
