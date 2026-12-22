'use client';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

export default function LeadImport({ compact = false }) {
  const router = useRouter();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true); setMsg(''); setErr('');
    const fd = new FormData();
    const list = window.prompt('Name this list (for example: Houston or Miami). You can filter contacts by it.', '');
    if (list === null) { e.target.value = ''; return; }
    fd.set('file', file);
    fd.set('list', list);
    try {
      const res = await fetch('/api/leads/import', { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setErr(data.error || 'Import failed.');
      else {
        const s = data.stats;
        setMsg(`${s.created} new, ${s.updated} updated · ${s.noEmail + s.invalidEmail} skipped (no usable email)`);
        router.refresh();
      }
    } catch { setErr('Could not reach the server.'); }
    setBusy(false);
    e.target.value = '';
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <input ref={input} type="file" accept=".csv,text/csv" hidden onChange={onFile} />
      <button type="button" className={`bt${compact ? '' : ' p'}`} onClick={() => input.current?.click()} disabled={busy}>{busy ? 'Importing…' : 'Import leads CSV'}</button>
      {msg && <span className="sub" role="status" style={{ color: '#D7C9FA' }}>{msg}</span>}
      {err && <span className="er" role="alert">{err}</span>}
    </div>
  );
}
