'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function CampaignControls({ id, status }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function act(action) {
    if (action === 'delete' && !confirm('Delete this campaign and its queue? Sent emails stay in the inbox.')) return;
    setBusy(true); setError('');
    const res = await fetch('/api/campaigns', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || 'Something went wrong.');
    router.replace('/dashboard');
    router.refresh();
  }

  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
      {error && <span className="er" role="alert">{error}</span>}
      {status === 'running' && <button type="button" className="bt" disabled={busy} onClick={() => act('pause')}>Pause</button>}
      {(status === 'draft' || status === 'paused') && <button type="button" className="bt p" disabled={busy} onClick={() => act(status === 'draft' ? 'start' : 'resume')}>{status === 'draft' ? 'Start campaign' : 'Resume'}</button>}
      {status !== 'running' && <button type="button" className="bt" disabled={busy} onClick={() => act('delete')}>Delete</button>}
    </div>
  );
}

// How long to wait between two emails. Empty = spread evenly over the send window.
export function GapControl({ id, gap, auto }) {
  const router = useRouter();
  const [v, setV] = useState(gap ?? '');
  const [msg, setMsg] = useState({ text: '', bad: false });
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    setBusy(true); setMsg({ text: '' });
    const res = await fetch('/api/campaigns', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action: 'gap', gapMinutes: v }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setMsg({ text: data.error || 'Could not save.', bad: true });
    setMsg({ text: 'Saved.' });
    router.refresh();
  }

  return (
    <form onSubmit={save} style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
      <label htmlFor="gap">Gap between emails</label>
      <input id="gap" className="inp" type="number" min="1" max="1440" value={v} onChange={(e) => setV(e.target.value)} placeholder={`Auto (~${auto})`} style={{ width: 120, height: 34 }} />
      <span className="sub">minutes</span>
      <button className="bt" style={{ height: 34 }} disabled={busy || String(v) === String(gap ?? '')}>Save</button>
      {msg.text && <span className={msg.bad ? 'er' : 'sub'} role="status">{msg.text}</span>}
    </form>
  );
}
