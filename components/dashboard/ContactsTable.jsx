'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ISSUE_LABEL } from '@/lib/leads/classify';

export default function ContactsTable({ rows, total, filter, openId, canDelete }) {
  const router = useRouter();
  const [picked, setPicked] = useState(() => new Set());
  const [all, setAll] = useState(false); // every contact matching the filters, on all pages
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pageAll = rows.length > 0 && rows.every((r) => all || picked.has(r.id));
  const count = all ? total : picked.size;
  const clear = () => { setPicked(new Set()); setAll(false); setError(''); };

  function toggle(id) {
    // Unticking one while "all matching" is on falls back to this page's ticks.
    const next = new Set(all ? rows.map((r) => r.id) : picked);
    next.has(id) ? next.delete(id) : next.add(id);
    setAll(false); setPicked(next);
  }
  function togglePage() {
    if (pageAll) return clear();
    setPicked(new Set([...picked, ...rows.map((r) => r.id)]));
  }

  async function remove() {
    if (!window.confirm(`Delete ${count.toLocaleString()} contact${count === 1 ? '' : 's'} and their email history? This cannot be undone.`)) return;
    setBusy(true); setError('');
    const res = await fetch('/api/leads', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(all ? { filter, expect: total } : { ids: [...picked] }) }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setBusy(false);
    if (!res?.ok) return setError(data.error || 'Could not delete.');
    clear(); router.refresh();
  }

  return (
    <>
      {canDelete && count > 0 && (
        <div className="selbar" role="status">
          <b>{count.toLocaleString()} selected</b>
          {!all && total > picked.size && pageAll && <button type="button" className="lnk" onClick={() => setAll(true)}>Select all {total.toLocaleString()} matching</button>}
          <button type="button" className="lnk" onClick={clear}>Clear selection</button>
          {error && <span className="er">{error}</span>}
          <button type="button" className="bt danger" onClick={remove} disabled={busy}>{busy ? 'Deleting…' : `Delete ${count.toLocaleString()}`}</button>
        </div>
      )}
      <div className="cd tbl">
        <table>
          <thead>
            <tr>
              {canDelete && <th className="ck"><input type="checkbox" checked={pageAll} onChange={togglePage} aria-label="Select every contact on this page" /></th>}
              <th>Business</th><th>Contact</th><th>Website problems</th><th>Status</th><th>Last email</th><th>Score</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={7} style={{ color: '#6f6d79', padding: 28 }}>No contacts match these filters.</td></tr>}
            {rows.map((l) => (
              <tr key={l.id} className={openId === l.id || all || picked.has(l.id) ? 'on' : ''}>
                {canDelete && <td className="ck"><input type="checkbox" checked={all || picked.has(l.id)} onChange={() => toggle(l.id)} aria-label={`Select ${l.name}`} /></td>}
                <td><Link href={l.href} scroll={false} className="rowlink"><b>{l.name}</b></Link><div className="sub">{l.where}</div></td>
                <td><div className={l.email ? '' : 'sub'}>{l.email || 'No email'}</div><div className="sub">{l.phone}</div>{l.check && <div className="sub">{l.check}</div>}</td>
                <td><div className="chips">{l.issues.map((i) => <span key={i} className={`chip i-${i}`}>{ISSUE_LABEL[i]}</span>)}</div></td>
                <td><span className={`badge s-${l.status}`}>{l.statusLabel}</span>{l.stage !== 'Lead' && <div className="sub">{l.stage}</div>}</td>
                <td>{l.emails ? <><div>{l.lastAt} <span className="sub">· {l.emails} sent</span></div><div className="sub">{l.lastStatus}</div></> : <span className="sub">—</span>}</td>
                <td><b>{l.score ?? '–'}</b>{l.tier && <div className="sub">Tier {l.tier}</div>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
