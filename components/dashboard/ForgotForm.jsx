'use client';
import Link from 'next/link';
import { useState } from 'react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) { setError('Enter a valid email address.'); return; }
    setError('');
    setBusy(true);
    try {
      await fetch('/api/auth/forgot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      setSent(true);
    } catch { setError('Could not reach the server. Try again.'); }
    setBusy(false);
  }

  if (sent) {
    return (
      <div role="status">
        <span className="ok-ic"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="16" height="12" rx="2" /><path d="M3.5 6.5L11 12l7.5-5.5" /></svg></span>
        <h1 className="sf" style={{ marginTop: 24 }}>Check your <em>inbox.</em></h1>
        <p className="lead">If an account exists for <b style={{ fontWeight: 500, color: '#F2F0F5' }}>{email.trim()}</b>, we’ve sent a link to reset your password. It expires in 30 minutes.</p>
        <div style={{ display: 'flex', gap: 10, marginTop: 32, flexWrap: 'wrap' }}>
          <Link href="/login" className="bt p" style={{ height: 46 }}>Back to sign in</Link>
          <button type="button" className="bt" style={{ height: 46 }} onClick={() => setSent(false)}>Use a different email</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="mo" style={{ color: '#CDBBF8', marginBottom: 18 }}>Reset password</div>
      <h1 className="sf">Forgot your <em>password?</em></h1>
      <p className="lead">Enter the email you sign in with and we’ll send you a link to choose a new one.</p>
      <div style={{ display: 'grid', gap: 18, marginTop: 32 }}>
        <label className="fl">Email
          <input className={`inp${error ? ' bad' : ''}`} type="email" autoComplete="email" placeholder="you@promptsuite.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} />
          {error && <span className="er" role="alert">{error}</span>}
        </label>
        <button type="submit" className="bt p" style={{ height: 46, opacity: busy ? 0.7 : 1 }} disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
        <Link href="/login" className="bt" style={{ height: 46 }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 2L4 7l5 5" /></svg>Back to sign in
        </Link>
      </div>
    </form>
  );
}
