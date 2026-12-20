'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const errs = {};
    if (!EMAIL_RE.test(email.trim())) errs.email = 'Enter a valid email address.';
    if (!password) errs.password = 'Enter your password.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, remember }) });
      if (res.ok) { router.replace('/dashboard'); router.refresh(); return; }
      const data = await res.json().catch(() => ({}));
      setErrors({ form: data.error || 'Could not sign in. Try again.' });
    } catch { setErrors({ form: 'Could not reach the server. Try again.' }); }
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="mo" style={{ color: '#CDBBF8', marginBottom: 18 }}>Sign in</div>
      <h1 className="sf">Welcome <em>back.</em></h1>
      <p className="lead">Sign in to run your campaigns and reply to leads.</p>

      <div style={{ display: 'grid', gap: 18, marginTop: 32 }}>
        <label className="fl">Email
          <input className={`inp${errors.email ? ' bad' : ''}`} type="email" autoComplete="email" placeholder="you@promptsuite.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
          {errors.email && <span className="er" role="alert">{errors.email}</span>}
        </label>
        <label className="fl">
          <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>Password<Link href="/forgot-password" style={{ color: '#BCA5F5', fontSize: 12.5 }}>Forgot password?</Link></span>
          <span className="pw">
            <input className={`inp${errors.password ? ' bad' : ''}`} type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errors.password} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button>
          </span>
          {errors.password && <span className="er" role="alert">{errors.password}</span>}
        </label>
        <label className="chk"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />Keep me signed in on this device</label>
        {errors.form && <div className="er" role="alert">{errors.form}</div>}
        <button type="submit" className="bt p" style={{ height: 46, opacity: busy ? 0.7 : 1 }} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </div>

      <p style={{ margin: '28px 0 0', color: '#6f6d79', fontSize: 12.5 }}>Access is by invitation only. Need an account? Ask your PromptSuite admin.</p>
    </form>
  );
}
