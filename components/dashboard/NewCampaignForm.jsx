'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ISSUES, ISSUE_LABEL } from '@/lib/leads/classify';

export default function NewCampaignForm({ boxes, ready, dryRun }) {
  const router = useRouter();
  const [f, setF] = useState({ name: '', mailboxId: boxes[0]?.id || '', dailyLimit: 80, windowStart: '09:00', windowEnd: '17:00', timezone: 'Asia/Karachi', tier: '', maxLeads: 5000, gapMinutes: '' });
  const [issues, setIssues] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const toggle = (i) => setIssues((a) => (a.includes(i) ? a.filter((x) => x !== i) : [...a, i]));

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    const res = await fetch('/api/campaigns', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, issues }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error || 'Could not create the campaign.');
    router.push(`/dashboard?c=${data.id}`);
    router.refresh();
  }

  if (boxes.length === 0) {
    return <div className="cd vw" style={{ padding: 32 }}><div className="sf" style={{ fontSize: 28 }}>You need a mailbox first</div><p style={{ color: '#96949F' }}>Campaigns send from a mailbox. <Link href="/dashboard/mailboxes" style={{ color: '#BCA5F5' }}>Open mailboxes</Link></p></div>;
  }

  return (
    <form className="vw" style={{ display: 'grid', gap: 20, maxWidth: 760 }} onSubmit={submit} noValidate>
      <div className="cd">
        <div style={{ fontWeight: 500, marginBottom: 14 }}>Campaign</div>
        <div style={{ display: 'grid', gap: 16 }}>
          <label className="fl">Name<input className="inp" value={f.name} onChange={set('name')} placeholder="e.g. Houston manufacturers, December" /></label>
          <label className="fl">Send from<select className="inp" value={f.mailboxId} onChange={set('mailboxId')}>{boxes.map((b) => <option key={b.id} value={b.id}>{b.display_name ? `${b.display_name} <${b.address}>` : b.address}</option>)}</select></label>
        </div>
      </div>

      <div className="cd">
        <div style={{ fontWeight: 500, marginBottom: 14 }}>Who to contact</div>
        <p className="sub" style={{ margin: '0 0 12px' }}>{ready.n.toLocaleString()} leads are ready (have an email, never contacted). Leave the filters empty to use all of them, best score first.</p>
        <div className="fl"><span>Only leads with any of these issues</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {ISSUES.filter((i) => i !== 'no_website').map((i) => <button key={i} type="button" className={`tg${issues.includes(i) ? ' on' : ''}`} style={{ cursor: 'pointer', padding: '6px 14px' }} onClick={() => toggle(i)}>{ISSUE_LABEL[i]}</button>)}
          </div>
        </div>
        <div className="gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(200px,100%),1fr))', marginTop: 16 }}>
          <label className="fl">Tier<select className="inp" value={f.tier} onChange={set('tier')}><option value="">Any</option><option value="A">A only ({ready.a})</option><option value="B">B only ({ready.b})</option></select></label>
          <label className="fl">At most<input className="inp" type="number" min="1" max="5000" value={f.maxLeads} onChange={set('maxLeads')} /></label>
        </div>
      </div>

      <div className="cd">
        <div style={{ fontWeight: 500, marginBottom: 14 }}>Schedule</div>
        <div className="gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(160px,100%),1fr))' }}>
          <label className="fl">Emails per day<input className="inp" type="number" min="1" max="500" value={f.dailyLimit} onChange={set('dailyLimit')} /></label>
          <label className="fl">Gap in minutes<input className="inp" type="number" min="1" max="1440" value={f.gapMinutes} onChange={set('gapMinutes')} placeholder="Auto" /></label>
          <label className="fl">From<input className="inp" type="time" value={f.windowStart} onChange={set('windowStart')} /></label>
          <label className="fl">Until<input className="inp" type="time" value={f.windowEnd} onChange={set('windowEnd')} /></label>
          <label className="fl">Time zone<select className="inp" value={f.timezone} onChange={set('timezone')}><option value="Asia/Karachi">Pakistan (PKT)</option><option value="America/Chicago">Houston (Central)</option><option value="America/New_York">US Eastern</option><option value="UTC">UTC</option></select></label>
        </div>
        <p className="sub" style={{ margin: '14px 0 0' }}>{f.gapMinutes ? `One email goes out every ${f.gapMinutes} minutes, up to the daily limit.` : <>Leave the gap empty to spread emails through the window with small random gaps, about one every {Math.max(1, Math.round(((parseInt(f.windowEnd) * 60 + parseInt(f.windowEnd.slice(3)) - parseInt(f.windowStart) * 60 - parseInt(f.windowStart.slice(3))) / Math.max(1, f.dailyLimit)) || 0))} minutes.</>} Sending pauses by itself if bounces pass 5%.</p>
      </div>

      {dryRun && <div className="cd" style={{ borderColor: 'rgba(227,178,107,.5)', color: '#E8BE7F' }}>Resend isn’t connected, so this campaign will run as a dry run: emails are prepared and logged but never sent.</div>}
      {error && <div className="er" role="alert">{error}</div>}
      <div style={{ display: 'flex', gap: 10 }}>
        <button type="submit" className="bt p" disabled={busy}>{busy ? 'Creating…' : 'Create campaign'}</button>
        <Link href="/dashboard" className="bt">Cancel</Link>
      </div>
      <p className="sub" style={{ margin: 0 }}>The campaign is created as a draft. Open it and press Start when you’re ready.</p>
    </form>
  );
}
