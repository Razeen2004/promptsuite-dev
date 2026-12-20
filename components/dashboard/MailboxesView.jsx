'use client';
import { useState } from 'react';
import { USERS } from '@/lib/dashboard-data';

export default function MailboxesView() {
  const [mode, setMode] = useState('existing');
  const seg = (k) => ({ height: 32, border: 0, background: mode === k ? '#BCA5F5' : 'transparent', color: mode === k ? '#09090B' : '#F2F0F5' });
  return (
    <div className="vw gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(440px,100%),1fr))', alignItems: 'start', gap: 28 }}>
      <div style={{ display: 'grid', gap: 28 }}>
        <div className="cd" style={{ padding: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}><div style={{ fontWeight: 500, fontSize: 16 }}>Team emails</div><span className="mo">3 users</span></div>
          {USERS.map((u) => (
            <div key={u.addr} className="rw" style={{ gridTemplateColumns: '40px minmax(0,1fr) auto', padding: '20px 0' }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#2a2a34', display: 'grid', placeItems: 'center', fontWeight: 500 }}>{u.ini}</div>
              <div style={{ minWidth: 0 }}>
                <b style={{ fontWeight: 500 }}>{u.name}</b>
                <div style={{ color: '#96949F', fontSize: 13, marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.addr}</div>
                <div style={{ color: '#6f6d79', fontSize: 12.5, marginTop: 2 }}>Forwards to {u.fwTo}</div>
              </div>
              <span className="mo" style={{ fontSize: 10 }}>{u.usage}</span>
            </div>
          ))}
        </div>
        <div className="cd" style={{ padding: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div><div style={{ fontWeight: 500, fontSize: 16 }}>Archive copy</div><div style={{ color: '#96949F', fontSize: 13, marginTop: 4 }}>Every email in and out is also saved to archive@promptsuite.com · 1,482 saved</div></div>
          <button type="button" className="bt">Export</button>
        </div>
      </div>

      <div className="cd" style={{ padding: 28 }}>
        <div style={{ fontWeight: 500, fontSize: 16, marginBottom: 22 }}>Add a user</div>
        <div style={{ display: 'grid', gap: 20 }}>
          <label className="fl">Full name<input className="inp" type="text" placeholder="e.g. Ayesha Khan" /></label>
          <div className="fl"><span>Business email</span>
            <div style={{ display: 'flex', gap: 6, padding: 4, border: '1px solid #2a2a34', borderRadius: 999, width: 'fit-content' }}>
              <button type="button" className="bt" onClick={() => setMode('existing')} style={seg('existing')}>Pick existing</button>
              <button type="button" className="bt" onClick={() => setMode('create')} style={seg('create')}>Create new</button>
            </div>
          </div>
          {mode === 'existing' ? (
            <label className="fl">Choose an address<select className="inp"><option>sales@promptsuite.com</option><option>hello@promptsuite.com</option><option>support@promptsuite.com</option></select></label>
          ) : (
            <label className="fl">New address
              <div style={{ display: 'flex' }}>
                <input className="inp" type="text" placeholder="ayesha" style={{ borderRadius: '8px 0 0 8px' }} />
                <span style={{ display: 'grid', placeItems: 'center', padding: '0 12px', border: '1px solid #2a2a34', borderLeft: 0, borderRadius: '0 8px 8px 0', color: '#96949F', whiteSpace: 'nowrap' }}>@promptsuite.com</span>
              </div>
            </label>
          )}
          <label className="fl">Forward incoming mail to<input className="inp" type="text" defaultValue="razeen@gmail.example" /></label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#b4b2bd' }}><span className="tgl" />Keep a copy on the archive</div>
          <button type="button" className="bt p" style={{ justifySelf: 'start' }}>Create user</button>
        </div>
      </div>
    </div>
  );
}
