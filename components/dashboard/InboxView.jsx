'use client';
import Link from 'next/link';
import { useState } from 'react';
import { THREADS } from '@/lib/dashboard-data';

const FOLDERS = [['inbox', 'Inbox'], ['starred', 'Starred'], ['sent', 'Sent'], ['archive', 'Archive']];
const COMPOSE = [['reply', 'Reply'], ['forward', 'Forward'], ['note', 'Internal note']];

export default function InboxView() {
  const [folder, setFolder] = useState('inbox');
  const [flt, setFlt] = useState('all');
  const [compose, setCompose] = useState('reply');
  const [stars, setStars] = useState({ 2: true });
  const [sel, setSel] = useState(undefined);

  const inF = (k, t) => (k === 'starred' ? !!stars[t.id] : t.folder === k);
  let list = THREADS.filter((t) => inF(folder, t));
  if (flt === 'unread') list = list.filter((t) => t.unread);
  const cur = list.find((t) => t.id === sel) || list[0] || THREADS[0];
  const starred = !!stars[cur.id];
  const on = (c) => (c ? { background: 'rgba(188,165,245,.12)', color: '#D7C9FA', borderColor: 'rgba(188,165,245,.55)' } : { background: 'transparent', color: '#F2F0F5', borderColor: '#33333f' });

  return (
    <div className="vw" style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {FOLDERS.map(([k, name]) => (
            <button key={k} type="button" className="bt" style={on(k === folder)} onClick={() => { setFolder(k); setSel(undefined); }}>
              {name}<span className="mo" style={{ fontSize: 10, color: 'inherit', opacity: 0.75 }}>{THREADS.filter((t) => inF(k, t)).length}</span>
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link href="/dashboard/mailboxes" className="bt">Mailboxes</Link>
          <Link href="/dashboard/contacts" className="bt">Contacts</Link>
          <button type="button" className="bt p">+ Compose</button>
        </div>
      </div>

      <div className="cd ib">
        <div className="ib-l">
          <div style={{ padding: '18px 20px', borderBottom: '1px solid #24242D', display: 'grid', gap: 12 }}>
            <input className="inp" type="search" placeholder="Search this folder…" />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[['all', 'All'], ['unread', 'Unread']].map(([k, label]) => (
                <button key={k} type="button" className="tg" style={{ cursor: 'pointer', ...on(k === flt) }} onClick={() => setFlt(k)}>{label}</button>
              ))}
            </div>
          </div>
          {list.length === 0 && <div style={{ padding: 28, color: '#6f6d79' }}>Nothing here.</div>}
          {list.map((t) => (
            <button key={t.id} type="button" className="th" onClick={() => setSel(t.id)} style={{ background: t.id === cur.id ? '#19191F' : 'transparent' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: t.unread ? '#BCA5F5' : 'transparent', flex: 'none' }} />
                  <b style={{ fontWeight: t.unread ? 600 : 400, fontSize: 14.5 }}>{t.name}</b>
                  <span style={{ color: '#BCA5F5' }}>{stars[t.id] ? '★' : ''}</span>
                </span>
                <span className="mo" style={{ fontSize: 10 }}>{t.time}</span>
              </div>
              <div style={{ fontSize: 13, marginTop: 6, color: '#b4b2bd', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingLeft: 15 }}>{t.subject.replace('Re: ', '')}</div>
              <div style={{ fontSize: 12.5, marginTop: 2, color: '#6f6d79', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingLeft: 15 }}>{t.preview}</div>
            </button>
          ))}
        </div>

        <div className="ib-m">
          <div style={{ padding: '26px 36px', borderBottom: '1px solid #24242D', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
            <div>
              <h2 className="sf" style={{ margin: 0, fontSize: 32, lineHeight: 1.1 }}>{cur.subject}</h2>
              <div style={{ color: '#96949F', fontSize: 13, marginTop: 8 }}>{cur.name} · {cur.email} · <span style={{ color: '#BCA5F5' }}>{cur.stage}</span></div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="bt" onClick={() => setStars((s) => ({ ...s, [cur.id]: !s[cur.id] }))}>{starred ? '★ Starred' : '☆ Star'}</button>
              <button type="button" className="bt">Mark unread</button><button type="button" className="bt">Archive</button><button type="button" className="bt">Delete</button>
            </div>
          </div>
          <div style={{ padding: 36, flex: 1, display: 'grid', gap: 20, alignContent: 'start' }}>
            <div style={{ fontSize: 16, lineHeight: 1.75, color: '#d6d4dc', maxWidth: 640 }}><p style={{ margin: '0 0 16px' }}>{cur.p1}</p><p style={{ margin: 0 }}>{cur.p2}</p></div>
          </div>
          <div style={{ padding: '22px 36px 30px', borderTop: '1px solid #24242D', display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', gap: 20 }}>
              {COMPOSE.map(([k, label]) => (
                <button key={k} type="button" onClick={() => setCompose(k)} style={{ border: 0, borderBottom: `2px solid ${k === compose ? '#BCA5F5' : 'transparent'}`, background: 'transparent', cursor: 'pointer', padding: '0 0 6px', fontSize: 14, color: k === compose ? '#F2F0F5' : '#96949F' }}>{label}</button>
              ))}
            </div>
            {compose === 'forward' && <input className="inp" type="text" placeholder="Forward to…" aria-label="Forward to" />}
            {compose === 'reply' && <textarea key={'r' + cur.id} className="inp" rows={4} aria-label="Write a reply" defaultValue={`Thanks ${cur.first}, glad this is useful. I’ll send a short outline today. Does Thursday work for a 20 minute call?`} />}
            {compose === 'forward' && <textarea className="inp" rows={4} aria-label="Forward message" defaultValue="Forwarding this conversation for your review." />}
            {compose === 'note' && <textarea className="inp" rows={4} aria-label="Internal note" placeholder="Only your team sees this. Nothing is emailed." />}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <select className="inp" style={{ width: 'auto', height: 36 }} aria-label="Insert template"><option>Insert template…</option><option>Intro email</option><option>Follow-up</option><option>Book a call</option></select>
                <Link href="/dashboard/templates" className="bt" style={{ height: 36 }}>Edit templates</Link>
                <button type="button" className="bt" style={{ height: 36 }}>Attach file</button>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ color: '#96949F', fontSize: 12.5 }}>Copy saved to archive</span>
                <button type="button" className="bt">Send later</button>
                <button type="button" className="bt p">{compose === 'reply' ? 'Send reply' : compose === 'forward' ? 'Forward' : 'Save note'}</button>
              </div>
            </div>
          </div>
        </div>

        <div className="ib-r">
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ width: 46, height: 46, borderRadius: '50%', background: '#3d3552', display: 'grid', placeItems: 'center', fontWeight: 500, fontSize: 17 }}>{cur.name[0]}</div>
            <div style={{ minWidth: 0 }}><b style={{ fontWeight: 500 }}>{cur.name}</b><div className="sub">{cur.company}</div></div>
          </div>
          <label className="fl">Stage<select className="inp"><option>Lead</option><option>Replied</option><option>Interested</option><option>Call booked</option><option>Won</option><option>Not interested</option></select></label>
          <label className="fl">Notes<textarea className="inp" rows={4} placeholder="Add a private note…" /></label>
          <div style={{ display: 'grid', gap: 10 }}>
            <div className="mo">Timeline</div>
            <div style={{ fontSize: 13, color: '#b4b2bd', display: 'grid', gap: 8 }}><div>Email sent · {cur.sent}</div><div>Reply received · {cur.time} ago</div></div>
          </div>
          <button type="button" className="bt">Add a follow-up</button>
        </div>
      </div>
    </div>
  );
}
