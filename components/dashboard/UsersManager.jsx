'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function UsersManager({ users, meId }) {
  const router = useRouter();
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'member' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function create(e) {
    e.preventDefault();
    setBusy(true); setError('');
    const res = await fetch('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || 'Could not create the user.');
    setF({ name: '', email: '', password: '', role: 'member' });
    router.refresh();
  }

  async function patch(body) {
    await fetch('/api/users', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    router.refresh();
  }

  return (
    <div className="vw gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(440px,100%),1fr))', alignItems: 'start', gap: 28 }}>
      <div className="cd" style={{ padding: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}><div style={{ fontWeight: 500, fontSize: 16 }}>Team members</div><span className="mo">{users.length} users</span></div>
        {users.map((u) => (
          <div key={u.id} className="rw" style={{ gridTemplateColumns: '40px minmax(0,1fr) auto', padding: '18px 0', opacity: u.active ? 1 : 0.5 }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#2a2a34', display: 'grid', placeItems: 'center', fontWeight: 500 }}>{u.name[0]}</div>
            <div style={{ minWidth: 0 }}>
              <b style={{ fontWeight: 500 }}>{u.name}</b> <span className={`tg${u.role === 'admin' ? ' on' : ''}`} style={{ marginLeft: 6 }}>{u.role}</span>{!u.active && <span className="tg wn" style={{ marginLeft: 6 }}>Disabled</span>}
              <div style={{ color: '#96949F', fontSize: 13, marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.email}</div>
              <div style={{ color: '#6f6d79', fontSize: 12.5, marginTop: 2 }}>{u.mailboxes.length ? `Sends as ${u.mailboxes.join(', ')}` : 'No mailbox assigned yet'}</div>
            </div>
            {u.id !== meId && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <button type="button" className="bt" style={{ height: 32 }} onClick={() => patch({ id: u.id, role: u.role === 'admin' ? 'member' : 'admin' })}>Make {u.role === 'admin' ? 'member' : 'admin'}</button>
                <button type="button" className="bt" style={{ height: 32 }} onClick={() => patch({ id: u.id, active: !u.active })}>{u.active ? 'Disable' : 'Enable'}</button>
              </div>
            )}
          </div>
        ))}
      </div>

      <form className="cd" style={{ padding: 28 }} onSubmit={create} noValidate>
        <div style={{ fontWeight: 500, fontSize: 16, marginBottom: 22 }}>Add a user</div>
        <div style={{ display: 'grid', gap: 20 }}>
          <label className="fl">Full name<input className="inp" value={f.name} onChange={set('name')} placeholder="e.g. Ayesha Khan" /></label>
          <label className="fl">Sign-in email<input className="inp" type="email" value={f.email} onChange={set('email')} placeholder="ayesha@example.com" /></label>
          <label className="fl">Temporary password<input className="inp" type="text" value={f.password} onChange={set('password')} placeholder="At least 10 characters" autoComplete="off" /></label>
          <label className="fl">Role<select className="inp" value={f.role} onChange={set('role')}><option value="member">Member — can send and reply</option><option value="admin">Admin — full access</option></select></label>
          {error && <div className="er" role="alert">{error}</div>}
          <button type="submit" className="bt p" style={{ justifySelf: 'start' }} disabled={busy}>{busy ? 'Creating…' : 'Create user'}</button>
          <p className="sub" style={{ margin: 0 }}>Share the password with them directly. They can change it with “Forgot password” after signing in.</p>
        </div>
      </form>
    </div>
  );
}
