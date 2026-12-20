import { Resend } from 'resend';

let client;
export const resendConfigured = () => !!process.env.RESEND_API_KEY;
// Webhook signature checks work without a real key, so fall back to a placeholder for construction only.
export const resend = () => (client ||= new Resend(process.env.RESEND_API_KEY || 're_not_configured'));

export const appUrl = () => (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
