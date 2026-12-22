'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const FOLDERS = [['inbox', 'Inbox'], ['sent', 'Sent'], ['starred', 'Starred'], ['archive', 'Archive']];
const COMPOSE = [['reply', 'Reply'], ['forward', 'Forward'], ['note', 'Internal note']];
const STAGES = ['Lead', 'Contacted', 'Replied', 'Interested', 'Asked for work', 'Call requested', 'Call booked', 'Won', 'Not interested', 'Auto-reply'];

const ago = (d) => {
  const s = Math.max(1, Math.round((Date.now() - new Date(d)) / 1000));
  return s < 3600 ? `${Math.max(1, Math.round(s / 60))}m` : s < 86400 ? `${Math.round(s / 3600)}h` : `${Math.round(s / 86400)}d`;
};
const fmt = (d) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const STATUS = { dry_run: 'dry run', sent: 'sent', delivered: 'delivered', bounced: 'bounced', complained: 'complaint', failed: 'failed' };

async function call(method, data) {
  const res = await fetch('/api/inbox', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).catch(() => null);
  const json = res ? await res.json().catch(() => ({})) : {};
  return { ok: !!res?.ok, ...json, error: res?.ok ? null : json.error || 'Could not reach the server.' };
}

// The email exactly as sent/received, in a sandbox (no scripts), sized to its content.
function MailFrame({ doc, title }) {
  const ref = useRef(null);
  const [h, setH] = useState(320);
  // The <html> box is as tall as its content (including body margins), whatever the frame's current height.
  const fit = () => { const d = ref.current?.contentDocument; if (d?.body) setH(Math.min(2400, Math.ceil(d.documentElement.getBoundingClientRect().height) + 2)); };
  useEffect(() => { const id = setTimeout(fit, 300); return () => clearTimeout(id); }, [doc]);
  return <iframe ref={ref} className="mail-frame" title={title} sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox" srcDoc={doc} onLoad={fit} style={{ height: h }} />;
}

function Message({ m, leadName, open: initial }) {
  const [open, setOpen] = useState(initial);
  const [asText, setAsText] = useState(false);
  const incoming = m.direction === 'in';
  const who = m.direction === 'note' ? `Note by ${m.by || 'team'}` : incoming ? leadName : m.by || 'Campaign';
  return (
    <article className={`msg ${m.direction}`}>
      <button type="button" className="msg-h" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="av">{who[0]?.toUpperCase()}</span>
        <span className="msg-w">
          <b>{who}</b>
          <span className="sub">{m.direction === 'note' ? 'Only your team sees this' : open ? `${m.from || ''} → ${m.to || ''}` : m.text.slice(0, 120)}</span>
        </span>
        <span className="msg-r">
          {m.direction === 'out' && <span className={`tg ${['bounced', 'failed', 'complained'].includes(m.status) ? 'wn' : ''}`}>{STATUS[m.status] || m.status}</span>}
          <span className="mo">{fmt(m.at)}</span>
        </span>
      </button>
      {open && (
        <div className="msg-b">
          {(m.template || (m.doc && m.direction !== 'note')) && (
            <div className="msg-t">
              {m.template && <span className="tg on">{m.template}</span>}
              {m.doc && <button type="button" className="lnk" onClick={() => setAsText(!asText)}>{asText ? 'Show email design' : 'Show plain text'}</button>}
            </div>
          )}
          {m.doc && !asText ? <MailFrame doc={m.doc} title={m.subject || 'Email'} /> : <div className="msg-x">{m.text}</div>}
        </div>
      )}
    </article>
  );
}

// Reply / forward / note. Keyed by conversation, so a draft never carries over to someone else.
function Composer({ leadId, onSent }) {
  const [mode, setMode] = useState('reply');
  const [body, setBody] = useState('');
  const [to, setTo] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ text: '', bad: false });

  async function send() {
    if (busy || !body.trim()) return;
    setBusy(true); setMsg({ text: '' });
    const r = await call('POST', { leadId, mode, body, to });
    setBusy(false);
    if (!r.ok) return setMsg({ text: r.error, bad: true });
    setBody(''); setMsg({ text: r.dry ? 'Dry run: saved, not really sent.' : mode === 'note' ? 'Note saved.' : 'Sent.' });
    onSent();
  }

  return (
    <div className="cmp">
      <div className="cmp-tabs">
        {COMPOSE.map(([k, label]) => <button key={k} type="button" className={k === mode ? 'on' : ''} onClick={() => setMode(k)}>{label}</button>)}
      </div>
      {mode === 'forward' && <input className="inp" type="email" placeholder="Forward to…" aria-label="Forward to" value={to} onChange={(e) => setTo(e.target.value)} />}
      <textarea className="inp" rows={3} aria-label="Message" value={body} onChange={(e) => setBody(e.target.value)}
        onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') send(); }}
        placeholder={mode === 'note' ? 'Only your team sees this. Nothing is emailed.' : mode === 'forward' ? 'Add a message…' : 'Write a reply…'} />
      <div className="cmp-f">
        <span className={msg.bad ? 'er' : 'sub'} role="status">{msg.text || 'Ctrl + Enter to send'}</span>
        <button type="button" className="bt p" disabled={busy || !body.trim()} onClick={send}>{busy ? 'Sending…' : mode === 'reply' ? 'Send reply' : mode === 'forward' ? 'Forward' : 'Save note'}</button>
      </div>
    </div>
  );
}

function NewEmail({ boxes, prefill, onClose, onSent }) {
  const [f, setF] = useState({ mailboxId: boxes[0]?.id || '', to: prefill?.email || '', name: prefill?.name || '', subject: '', body: '', design: true });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    const r = await call('POST', { mode: 'new', ...f });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    onSent(r.leadId);
  }

  return (
    <div className="ovl" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <form className="dlg" role="dialog" aria-modal="true" aria-label="New email" onSubmit={submit}>
        <div className="dlg-h"><h2 className="sf">New email</h2><button type="button" className="bt" onClick={onClose}>Close</button></div>
        {boxes.length === 0 ? (
          <p className="sub">You need a mailbox first. <Link href="/dashboard/mailboxes" style={{ color: '#BCA5F5' }}>Open Mailboxes</Link></p>
        ) : (
          <>
            <label className="fl">From<select className="inp" value={f.mailboxId} onChange={set('mailboxId')}>{boxes.map((b) => <option key={b.id} value={b.id}>{b.display_name ? `${b.display_name} <${b.address}>` : b.address}</option>)}</select></label>
            <div className="two">
              <label className="fl">To<input className="inp" type="email" required autoFocus value={f.to} onChange={set('to')} placeholder="name@company.com" /></label>
              <label className="fl">Name (optional)<input className="inp" value={f.name} onChange={set('name')} placeholder="Company or person" /></label>
            </div>
            <label className="fl">Subject<input className="inp" required value={f.subject} onChange={set('subject')} /></label>
            <label className="fl">Message<textarea className="inp" rows={9} required value={f.body} onChange={set('body')} /></label>
            <label className="chk"><input type="checkbox" checked={f.design} onChange={set('design')} />Use the PromptSuite email design</label>
            <div className="cmp-f">
              <span className="er" role="alert">{error}</span>
              <button className="bt p" disabled={busy}>{busy ? 'Sending…' : 'Send email'}</button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}

export default function InboxView({ folder, unreadOnly, q, counts, boxes, threads, current, lead, messages, live, prefill }) {
  const router = useRouter();
  const [writing, setWriting] = useState(!!prefill);
  const [info, setInfo] = useState(true);
  const scroller = useRef(null);

  const href = (o) => {
    const u = new URLSearchParams({ f: folder, ...(unreadOnly && { u: '1' }), ...(q && { q }), ...(current && { t: current.id }), ...o });
    for (const [k, v] of [...u]) if (!v) u.delete(k);
    return `/dashboard/inbox?${u}`;
  };

  // Mark as read when it is opened (not on every live refresh, so "Mark unread" sticks).
  useEffect(() => {
    if (current?.unread) call('PATCH', { id: current.id, unread: false }).then(() => router.refresh());
  }, [current?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Jump to the newest message when a conversation opens or a message arrives.
  useEffect(() => {
    const el = scroller.current;
    const last = el?.lastElementChild;
    if (last) el.scrollTop = last.offsetTop - el.offsetTop - 12;
  }, [current?.id, messages.length]);

  async function patch(data) {
    await call('PATCH', { id: current.id, ...data });
    router.refresh();
  }

  return (
    <div className={`mbx${current ? ' open' : ''}`}>
      <div className="mbx-bar">
        <button type="button" className="bt p" onClick={() => setWriting(true)}>+ New email</button>
        <nav className="seg" aria-label="Folders">
          {FOLDERS.map(([k, name]) => <Link key={k} href={`/dashboard/inbox?f=${k}`} className={k === folder ? 'on' : ''}>{name}<i>{counts[k]}</i></Link>)}
        </nav>
        {live}
      </div>

      <div className="mbx-g">
        <section className="mbx-l" aria-label="Conversations">
          <div className="mbx-s">
            <form action="/dashboard/inbox"><input type="hidden" name="f" value={folder} /><input className="inp" type="search" name="q" key={q} defaultValue={q} placeholder="Search this folder…" /></form>
            <div className="seg sm">
              <Link href={href({ u: '' })} className={!unreadOnly ? 'on' : ''}>All</Link>
              <Link href={href({ u: '1' })} className={unreadOnly ? 'on' : ''}>Unread</Link>
            </div>
          </div>
          <div className="scr">
            {threads.length === 0 && <div className="empty">Nothing here yet.</div>}
            {threads.map((t) => (
              <Link key={t.id} href={href({ t: t.id })} className={`thr${t.id === current?.id ? ' on' : ''}${t.unread ? ' new' : ''}`} scroll={false}>
                <span className="thr-1"><b>{t.starred && <span style={{ color: '#BCA5F5' }}>★ </span>}{t.name}</b><span className="mo">{ago(t.at)}</span></span>
                <span className="thr-2">{t.subject}</span>
                <span className="thr-3">{t.status === 'bounced' && <span className="tg wn">bounced</span>}{t.preview}</span>
              </Link>
            ))}
          </div>
        </section>

        {current && lead ? (
          <>
            <section className="mbx-m" aria-label="Conversation">
              <header className="mbx-h">
                <Link href={href({ t: '' })} className="bt back">←</Link>
                <div className="ttl"><h2 title={current.subject}>{current.subject}</h2><div className="sub">{lead.name} · {lead.email || 'no email'}</div></div>
                <div className="acts">
                  <button type="button" className="bt" onClick={() => patch({ starred: !current.starred })}>{current.starred ? '★' : '☆'} Star</button>
                  <button type="button" className="bt" onClick={async () => { await patch({ unread: true }); router.push(href({ t: '' })); }}>Unread</button>
                  <button type="button" className="bt" onClick={() => patch({ archived: !current.archived })}>{current.archived ? 'Unarchive' : 'Archive'}</button>
                  <button type="button" className="bt info-t" onClick={() => setInfo(!info)} aria-pressed={info}>Details</button>
                </div>
              </header>
              <div className="scr msgs" ref={scroller}>
                {messages.map((m, i) => <Message key={m.id} m={m} leadName={lead.name} open={i === messages.length - 1 || m.direction !== 'out'} />)}
              </div>
              <Composer key={current.id} leadId={current.id} onSent={() => router.refresh()} />
            </section>

            {info && (
              <aside className="mbx-r scr" aria-label="Contact details">
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <span className="av lg">{lead.name[0]}</span>
                  <div style={{ minWidth: 0 }}><b style={{ fontWeight: 500 }}>{lead.name}</b><div className="sub">{lead.category?.split(';')[0]}</div></div>
                </div>
                <label className="fl">Stage<select className="inp" key={lead.id + lead.stage} defaultValue={lead.stage} onChange={(e) => patch({ stage: e.target.value })}>{STAGES.map((s) => <option key={s}>{s}</option>)}</select></label>
                <label className="fl">Notes<textarea className="inp" key={lead.id} rows={4} placeholder="Add a private note…" defaultValue={lead.notes || ''} onBlur={(e) => e.target.value !== (lead.notes || '') && patch({ notes: e.target.value })} /></label>
                <dl className="facts">
                  {lead.phone && <><dt>Phone</dt><dd><a href={`tel:${lead.phone}`}>{lead.phone}</a></dd></>}
                  {lead.website && <><dt>Website</dt><dd><a href={lead.website} target="_blank" rel="noreferrer">{lead.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a></dd></>}
                  {lead.address && <><dt>Address</dt><dd>{lead.address}</dd></>}
                  {lead.rating != null && <><dt>Rating</dt><dd>{lead.rating} ★ ({lead.reviews} reviews)</dd></>}
                  {lead.reasons && <><dt>Site problems</dt><dd>{lead.reasons.split(';').join(' · ')}</dd></>}
                </dl>
              </aside>
            )}
          </>
        ) : (
          <section className="mbx-m none"><div className="empty">Select a conversation, or write a new email.</div></section>
        )}
      </div>

      {writing && <NewEmail boxes={boxes} prefill={prefill} onClose={() => { setWriting(false); if (prefill) router.replace('/dashboard/inbox'); }} onSent={(id) => { setWriting(false); router.push(`/dashboard/inbox?f=sent&t=${id}`); router.refresh(); }} />}
    </div>
  );
}
