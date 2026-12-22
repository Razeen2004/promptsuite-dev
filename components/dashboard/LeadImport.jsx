'use client';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

export default function LeadImport({ compact = false }) {
  const router = useRouter();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [file, setFile] = useState(null); // chosen, waiting for its list name
  const [list, setList] = useState('');

  function onFile(e) {
    const chosen = e.target.files?.[0];
    e.target.value = '';
    if (!chosen) return;
    setFile(chosen); setList(chosen.name.replace(/\.csv$/i, '')); setMsg(''); setErr('');
  }

  async function upload(e) {
    e.preventDefault();
    if (!list.trim()) return;
    setBusy(true);
    const fd = new FormData();
    fd.set('file', file);
    fd.set('list', list.trim());
    setFile(null);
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
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <input ref={input} type="file" accept=".csv,text/csv" hidden onChange={onFile} />
      <button type="button" className={`bt${compact ? '' : ' p'}`} onClick={() => input.current?.click()} disabled={busy}>{busy ? 'Importing…' : 'Import leads CSV'}</button>
      {msg && <span className="sub" role="status" style={{ color: '#D7C9FA' }}>{msg}</span>}
      {err && <span className="er" role="alert">{err}</span>}
      {file && (
        <div className="ovl" onKeyDown={(e) => e.key === 'Escape' && setFile(null)}>
          <form className="dlg" role="dialog" aria-modal="true" aria-label="Name this list" onSubmit={upload} style={{ width: 'min(440px,100%)' }}>
            <div className="dlg-h"><h2 className="sf">Name this list</h2><button type="button" className="bt" onClick={() => setFile(null)}>Cancel</button></div>
            <label className="fl">List name<input className="inp" autoFocus maxLength={60} value={list} onChange={(e) => setList(e.target.value)} placeholder="e.g. Houston manufacturers" /></label>
            <p className="sub" style={{ margin: 0 }}>{file.name}. You can filter contacts and start a campaign by this name.</p>
            <button type="submit" className="bt p" style={{ justifySelf: 'start' }} disabled={!list.trim()}>Import</button>
          </form>
        </div>
      )}
    </div>
  );
}
