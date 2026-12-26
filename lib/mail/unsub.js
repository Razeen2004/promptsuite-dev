import { createHmac, timingSafeEqual } from 'node:crypto';
import { appUrl } from './client';

function secret() {
  const s = process.env.APP_SECRET;
  if (!s || s.length < 16) throw new Error('APP_SECRET is not set (use 16+ random characters)');
  return s;
}

const sig = (leadId, purpose = 'unsub') => createHmac('sha256', secret()).update(`${purpose}:${leadId}`).digest('base64url');

// Token = "<leadId>.<signature>". It can't be guessed or forged, and needs no database lookup.
export const unsubToken = (leadId) => `${leadId}.${sig(leadId)}`;

function verify(token, purpose) {
  const [id, mac] = String(token || '').split('.');
  if (!id || !mac) return null;
  const a = Buffer.from(mac);
  const b = Buffer.from(sig(id, purpose));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}
export const verifyUnsubToken = (token) => verify(token, 'unsub');
export const verifyInterestToken = (token) => verify(token, 'interest');
export const auditPath = (id) => `/audit/${id}.${sig(id, 'audit')}`;
export const auditPage = (id) => `${appUrl()}${auditPath(id)}`;
export const verifyAuditToken = (token) => token.split('.').length === 2 ? verify(token, 'audit') : null;
export const interestPage = (leadId) => `${appUrl()}/interested/${leadId}.${sig(leadId, 'interest')}`;

export const unsubPage = (leadId) => `${appUrl()}/unsubscribe/${unsubToken(leadId)}`;
export const unsubOneClick = (leadId) => `${appUrl()}/api/unsubscribe?t=${encodeURIComponent(unsubToken(leadId))}`;
