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
