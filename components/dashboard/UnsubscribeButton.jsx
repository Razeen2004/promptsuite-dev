'use client';
import { useState } from 'react';

export default function UnsubscribeButton({ token }) {
  const [state, setState] = useState('idle');

  async function go() {
    setState('busy');
    try {
      const res = await fetch(`/api/unsubscribe?t=${encodeURIComponent(token)}`, { method: 'POST' });
      setState(res.ok ? 'done' : 'error');
    } catch { setState('error'); }
  }

  if (state === 'done') {
    return (
      <div role="status">
        <h1 className="sf">You’re <em>unsubscribed.</em></h1>
        <p className="lead">We won’t email you again. Sorry to have bothered you.</p>
      </div>
    );
  }
  return (
    <div>
      <h1 className="sf">Unsubscribe from <em>PromptSuite?</em></h1>
      <p className="lead">Confirm and we’ll stop emailing you right away.</p>
      <button type="button" className="bt p" style={{ height: 46, marginTop: 28 }} onClick={go} disabled={state === 'busy'}>{state === 'busy' ? 'Working…' : 'Yes, unsubscribe me'}</button>
      {state === 'error' && <p className="er" role="alert" style={{ marginTop: 14 }}>Something went wrong. Please try again.</p>}
    </div>
  );
}
