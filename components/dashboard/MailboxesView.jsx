'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

const empty = { address: '', displayName: '', userId: '', forwardTo: '', replyTo: '', dailyLimit: 80, receiveOnly: false };

export default function MailboxesView({ boxes, users, isAdmin }) {
  const router = useRouter();
  const [f, setF] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  async function create(e) {
    e.preventDefault();
    setBusy(true); setError('');
    const res = await fetch('/api/mailboxes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || 'Could not create the mailbox.');
    setF(empty);
    router.refresh();
  }

  async function patch(body) {
    await fetch('/api/mailboxes', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    router.refresh();
  }

  return (
    <div className="vw gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(440px,100%),1fr))', alignItems: 'start', gap: 28 }}>
      <div className="cd" style={{ padding: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}><div style={{ fontWeight: 500, fontSize: 16 }}>Mailboxes</div><span className="mo">{boxes.length} {boxes.length === 1 ? 'address' : 'addresses'}</span></div>
        {boxes.length === 0 && <p style={{ color: '#6f6d79' }}>{isAdmin ? 'No mailboxes yet. Add the first one on the right.' : 'No mailbox is assigned to you yet. Ask an admin.'}</p>}
        {boxes.map((m) => (
          <div key={m.id} className="rw" style={{ gridTemplateColumns: 'minmax(0,1fr) auto', padding: '20px 0' }}>
            <div style={{ minWidth: 0 }}>
              <b style={{ fontWeight: 500 }}>{m.display_name || m.address}</b>{m.receive_only && <span className="tg" style={{ marginLeft: 8 }}>Receive only</span>}
              <div style={{ color: '#96949F', fontSize: 13, marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.address}</div>
              <div style={{ color: '#6f6d79', fontSize: 12.5, marginTop: 2 }}>{m.user_name ? `Assigned to ${m.user_name}` : 'Not assigned'}{m.forward_to ? ` · forwards to ${m.forward_to}` : ''}</div>
              {isAdmin ? (
                <label className="fl" style={{ marginTop: 10 }}>Replies go to
                  <input className="inp" type="email" style={{ height: 32, fontSize: 12.5 }} key={m.reply_to || ''} defaultValue={m.reply_to || ''} placeholder={m.address}
                    onBlur={(e) => e.target.value.trim() !== (m.reply_to || '') && patch({ id: m.id, action: 'replyTo', replyTo: e.target.value })}
                    onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
                </label>
              ) : m.reply_to && <div className="sub">Replies go to {m.reply_to}</div>}
              {isAdmin && (
                <select className="inp" style={{ height: 32, width: 'auto', marginTop: 10, fontSize: 12.5 }} value={m.user_id || ''} onChange={(e) => patch({ id: m.id, userId: e.target.value || null })} aria-label={`Assign ${m.address}`}>
                  <option value="">Not assigned</option>
                  {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              )}
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="mo" style={{ fontSize: 10 }}>{m.receive_only ? 'Receive only' : `${m.sent_today} / ${m.daily_limit} today`}</span>
              {isAdmin && <div><button type="button" className="bt" style={{ height: 30, marginTop: 10 }} onClick={() => confirm(`Delete ${m.address}?`) && patch({ id: m.id, action: 'delete' })}>Delete</button></div>}
            </div>
          </div>
        ))}
      </div>

      {isAdmin && (
        <form className="cd" style={{ padding: 28 }} onSubmit={create} noValidate>
          <div style={{ fontWeight: 500, fontSize: 16, marginBottom: 22 }}>Add a mailbox</div>
          <div style={{ display: 'grid', gap: 20 }}>
            <label className="fl">Email address<input className="inp" type="email" value={f.address} onChange={set('address')} placeholder="ayesha@mail.promptsuite.com" /></label>
            <label className="fl">Sender name<input className="inp" value={f.displayName} onChange={set('displayName')} placeholder="Ayesha Khan" /></label>
            <label className="fl">Assign to user<select className="inp" value={f.userId} onChange={set('userId')}><option value="">Not assigned yet</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}</select></label>
            <label className="fl">Replies go to (optional)<input className="inp" type="email" value={f.replyTo} onChange={set('replyTo')} placeholder="Same as the email address" /></label>
            <label className="fl">Forward incoming mail to (optional)<input className="inp" type="email" value={f.forwardTo} onChange={set('forwardTo')} placeholder="you@gmail.com" /></label>
            <label className="fl">Emails per day<input className="inp" type="number" min="1" max="500" value={f.dailyLimit} onChange={set('dailyLimit')} /></label>
            <label className="chk"><input type="checkbox" checked={f.receiveOnly} onChange={set('receiveOnly')} />Receive only (never sends campaigns)</label>
            {error && <div className="er" role="alert">{error}</div>}
            <button type="submit" className="bt p" style={{ justifySelf: 'start' }} disabled={busy}>{busy ? 'Adding…' : 'Add mailbox'}</button>
            <p className="sub" style={{ margin: 0 }}>The address must belong to a domain verified in Resend. With receiving turned on, any address on it can receive mail.</p>
          </div>
        </form>
      )}
    </div>
  );
}
