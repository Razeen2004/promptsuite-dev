'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

const FOLDERS = [['inbox', 'Inbox'], ['starred', 'Starred'], ['sent', 'Sent'], ['archive', 'Archive']];
const COMPOSE = [['reply', 'Reply'], ['forward', 'Forward'], ['note', 'Internal note']];
const STAGES = ['Lead', 'Replied', 'Interested', 'Asked for work', 'Call requested', 'Call booked', 'Won', 'Not interested', 'Auto-reply'];

const ago = (d) => {
  const s = Math.max(1, Math.round((Date.now() - new Date(d)) / 1000));
  return s < 3600 ? `${Math.max(1, Math.round(s / 60))}m` : s < 86400 ? `${Math.round(s / 3600)}h` : `${Math.round(s / 86400)}d`;
};
const fmt = (d) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function InboxView({ folder, unreadOnly, q, counts, threads, current, lead, messages }) {
  const router = useRouter();
  const [compose, setCompose] = useState('reply');
  const [body, setBody] = useState('');
  const [to, setTo] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');

  const href = (o) => {
    const u = new URLSearchParams({ f: folder, ...(unreadOnly && { u: '1' }), ...(q && { q }), ...(current && { t: current.id }), ...o });
    for (const [k, v] of [...u]) if (!v) u.delete(k);
    return `/dashboard/inbox?${u}`;
  };
  const on = (c) => (c ? { background: 'rgba(188,165,245,.12)', color: '#D7C9FA', borderColor: 'rgba(188,165,245,.55)' } : { background: 'transparent', color: '#F2F0F5', borderColor: '#33333f' });

  async function patch(data) {
    await fetch('/api/inbox', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: current.id, ...data }) });
    router.refresh();
  }

  async function send() {
    setBusy(true); setError(''); setNote('');
    const res = await fetch('/api/inbox', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ leadId: current.id, mode: compose, body, to }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || 'Could not send.');
    setBody(''); setNote(data.dry ? 'Dry run: saved, not really sent.' : compose === 'note' ? 'Note saved.' : 'Sent.');
    router.refresh();
  }

  return (
    <div className="vw" style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {FOLDERS.map(([k, name]) => (
            <Link key={k} href={`/dashboard/inbox?f=${k}`} className="bt" style={on(k === folder)}>{name}<span className="mo" style={{ fontSize: 10, color: 'inherit', opacity: 0.75 }}>{counts[k]}</span></Link>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link href="/dashboard/mailboxes" className="bt">Mailboxes</Link>
          <Link href="/dashboard/contacts" className="bt">Contacts</Link>
        </div>
      </div>

      <div className="cd ib">
        <div className="ib-l">
          <div style={{ padding: '18px 20px', borderBottom: '1px solid #24242D', display: 'grid', gap: 12 }}>
            <form action="/dashboard/inbox"><input type="hidden" name="f" value={folder} /><input className="inp" type="search" name="q" defaultValue={q} placeholder="Search this folder…" /></form>
            <div style={{ display: 'flex', gap: 6 }}>
              <Link href={href({ u: '', t: '' })} className="tg" style={on(!unreadOnly)}>All</Link>
              <Link href={href({ u: '1', t: '' })} className="tg" style={on(unreadOnly)}>Unread</Link>
            </div>
          </div>
          {threads.length === 0 && <div style={{ padding: 28, color: '#6f6d79' }}>Nothing here yet.</div>}
          {threads.map((t) => (
            <Link key={t.id} href={href({ t: t.id })} className="th" style={{ background: t.id === current?.id ? '#19191F' : 'transparent' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: t.unread ? '#BCA5F5' : 'transparent', flex: 'none' }} />
                  <b style={{ fontWeight: t.unread ? 600 : 400, fontSize: 14.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.name}</b>
                  <span style={{ color: '#BCA5F5' }}>{t.starred ? '★' : ''}</span>
                </span>
                <span className="mo" style={{ fontSize: 10 }}>{ago(t.at)}</span>
              </div>
              <div style={{ fontSize: 13, marginTop: 6, color: '#b4b2bd', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingLeft: 15 }}>{t.subject}</div>
              <div style={{ fontSize: 12.5, marginTop: 2, color: '#6f6d79', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingLeft: 15 }}>{t.preview}</div>
            </Link>
          ))}
        </div>

        {current && lead ? (
          <>
            <div className="ib-m">
              <div style={{ padding: '26px 36px', borderBottom: '1px solid #24242D', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                <div style={{ minWidth: 0 }}>
                  <h2 className="sf" style={{ margin: 0, fontSize: 32, lineHeight: 1.1 }}>{current.subject}</h2>
                  <div style={{ color: '#96949F', fontSize: 13, marginTop: 8 }}>{lead.name} · {lead.email || 'no email'} · <span style={{ color: '#BCA5F5' }}>{lead.stage}</span></div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="bt" onClick={() => patch({ starred: !current.starred })}>{current.starred ? '★ Starred' : '☆ Star'}</button>
                  <button type="button" className="bt" onClick={() => patch({ unread: true })}>Mark unread</button>
                  <button type="button" className="bt" onClick={() => patch({ archived: !current.archived })}>{current.archived ? 'Unarchive' : 'Archive'}</button>
                </div>
              </div>

              <div style={{ padding: '28px 36px', flex: 1, display: 'grid', gap: 18, alignContent: 'start' }}>
                {messages.map((m) => {
                  const mine = m.direction === 'out';
                  return (
                    <div key={m.id} style={{ borderLeft: `2px solid ${m.direction === 'in' ? '#BCA5F5' : m.direction === 'note' ? '#E8BE7F' : '#33333f'}`, paddingLeft: 16 }}>
                      <div className="mo" style={{ fontSize: 10, marginBottom: 6 }}>{m.direction === 'in' ? `From ${lead.name}` : m.direction === 'note' ? `Note · ${m.by || 'team'}` : `Sent${m.by ? ` by ${m.by}` : ' by campaign'}${m.status === 'dry_run' ? ' · dry run' : m.status === 'bounced' ? ' · bounced' : ''}`} · {fmt(m.created_at)}</div>
                      <div style={{ fontSize: 15, lineHeight: 1.7, color: mine ? '#b4b2bd' : '#d6d4dc', whiteSpace: 'pre-wrap', maxWidth: 680, overflowWrap: 'anywhere' }}>{m.text}</div>
                    </div>
                  );
                })}
              </div>

              <div style={{ padding: '22px 36px 30px', borderTop: '1px solid #24242D', display: 'grid', gap: 14 }}>
                <div style={{ display: 'flex', gap: 20 }}>
                  {COMPOSE.map(([k, label]) => (
                    <button key={k} type="button" onClick={() => setCompose(k)} style={{ border: 0, borderBottom: `2px solid ${k === compose ? '#BCA5F5' : 'transparent'}`, background: 'transparent', cursor: 'pointer', padding: '0 0 6px', fontSize: 14, color: k === compose ? '#F2F0F5' : '#96949F' }}>{label}</button>
                  ))}
                </div>
                {compose === 'forward' && <input className="inp" type="email" placeholder="Forward to…" aria-label="Forward to" value={to} onChange={(e) => setTo(e.target.value)} />}
                <textarea className="inp" rows={4} aria-label="Message" placeholder={compose === 'note' ? 'Only your team sees this. Nothing is emailed.' : compose === 'forward' ? 'Add a message…' : 'Write a reply…'} value={body} onChange={(e) => setBody(e.target.value)} />
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  {error && <span className="er" role="alert">{error}</span>}
                  {note && <span className="sub" style={{ color: '#D7C9FA' }} role="status">{note}</span>}
                  <button type="button" className="bt p" disabled={busy || !body.trim()} onClick={send}>{busy ? 'Sending…' : compose === 'reply' ? 'Send reply' : compose === 'forward' ? 'Forward' : 'Save note'}</button>
                </div>
              </div>
            </div>

            <div className="ib-r">
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ width: 46, height: 46, borderRadius: '50%', background: '#3d3552', display: 'grid', placeItems: 'center', fontWeight: 500, fontSize: 17 }}>{lead.name[0]}</div>
                <div style={{ minWidth: 0 }}><b style={{ fontWeight: 500 }}>{lead.name}</b><div className="sub">{lead.category}</div></div>
              </div>
              <label className="fl">Stage<select className="inp" key={lead.id + lead.stage} defaultValue={lead.stage} onChange={(e) => patch({ stage: e.target.value })}>{STAGES.map((s) => <option key={s}>{s}</option>)}</select></label>
              <label className="fl">Notes<textarea className="inp" key={lead.id} rows={4} placeholder="Add a private note…" defaultValue={lead.notes || ''} onBlur={(e) => e.target.value !== (lead.notes || '') && patch({ notes: e.target.value })} /></label>
              <div style={{ display: 'grid', gap: 6, fontSize: 13, color: '#b4b2bd' }}>
                {lead.phone && <div>Phone · {lead.phone}</div>}
                {lead.website && <div style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>Site · {lead.website}</div>}
              </div>
              <div style={{ display: 'grid', gap: 10 }}>
                <div className="mo">Timeline</div>
                <div style={{ fontSize: 13, color: '#b4b2bd', display: 'grid', gap: 8 }}>
                  {messages.filter((m) => m.direction !== 'note').map((m) => <div key={m.id}>{m.direction === 'in' ? 'Reply received' : 'Email sent'} · {fmt(m.created_at)}</div>)}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="ib-m" style={{ display: 'grid', placeItems: 'center', color: '#6f6d79', padding: 40 }}>Select a conversation.</div>
        )}
      </div>
    </div>
  );
}
