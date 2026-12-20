'use client';
import Link from 'next/link';
import { useState } from 'react';

export default function ResetForm({ token }) {
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    if (pw.length < 10) return setError('Use at least 10 characters.');
    if (pw !== pw2) return setError('The two passwords do not match.');
    setError('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, password: pw }) });
      if (res.ok) setDone(true);
      else setError((await res.json().catch(() => ({}))).error || 'Could not reset the password.');
    } catch { setError('Could not reach the server. Try again.'); }
    setBusy(false);
  }

  if (!token) {
    return (
      <div>
        <h1 className="sf">Link <em>missing.</em></h1>
        <p className="lead">This reset link is incomplete. Request a new one and use the link from the email.</p>
        <Link href="/forgot-password" className="bt p" style={{ height: 46, marginTop: 28 }}>Request a new link</Link>
      </div>
    );
  }

  if (done) {
    return (
      <div role="status">
        <span className="ok-ic"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 11.5l4 4 8-9" /></svg></span>
        <h1 className="sf" style={{ marginTop: 24 }}>Password <em>updated.</em></h1>
        <p className="lead">You can now sign in with your new password.</p>
        <Link href="/login" className="bt p" style={{ height: 46, marginTop: 28 }}>Go to sign in</Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="mo" style={{ color: '#CDBBF8', marginBottom: 18 }}>Reset password</div>
      <h1 className="sf">Choose a <em>new password.</em></h1>
      <p className="lead">Use at least 10 characters.</p>
      <div style={{ display: 'grid', gap: 18, marginTop: 32 }}>
        <label className="fl">New password
          <span className="pw">
            <input className="inp" type={show ? 'text' : 'password'} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
            <button type="button" onClick={() => setShow((s) => !s)}>{show ? 'Hide' : 'Show'}</button>
          </span>
        </label>
        <label className="fl">Repeat password<input className="inp" type={show ? 'text' : 'password'} autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} /></label>
        {error && <div className="er" role="alert">{error}</div>}
        <button type="submit" className="bt p" style={{ height: 46, opacity: busy ? 0.7 : 1 }} disabled={busy}>{busy ? 'Saving…' : 'Update password'}</button>
      </div>
    </form>
  );
}
