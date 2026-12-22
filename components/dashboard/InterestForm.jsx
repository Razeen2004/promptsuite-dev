'use client';
import { useState } from 'react';

export default function InterestForm({ token }) {
  const [state, setState] = useState('idle');
  const [note, setNote] = useState('');

  async function go(e) {
    e.preventDefault();
    setState('busy');
    try {
      const res = await fetch('/api/interested', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, note }) });
      setState(res.ok ? 'done' : 'error');
    } catch { setState('error'); }
  }

  if (state === 'done') {
    return (
      <div role="status">
        <h1 className="sf">Thank you, <em>we’ve got it.</em></h1>
        <p className="lead">We’ll email you a short outline soon.</p>
      </div>
    );
  }
  return (
    <form onSubmit={go}>
      <h1 className="sf">Want the <em>free outline?</em></h1>
      <p className="lead">Confirm and we’ll send you a short note on what we would change.</p>
      <textarea className="inp" rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything you’d like us to know? (optional)" aria-label="Your message (optional)" style={{ width: '100%', marginTop: 24 }} />
      <button type="submit" className="bt p" style={{ height: 46, marginTop: 18 }} disabled={state === 'busy'}>{state === 'busy' ? 'Sending…' : 'Yes, send it to me'}</button>
      {state === 'error' && <p className="er" role="alert" style={{ marginTop: 14 }}>Something went wrong. Please reply to the email instead.</p>}
    </form>
  );
}
