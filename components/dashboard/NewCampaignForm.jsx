'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ISSUES, ISSUE_LABEL } from '@/lib/leads/classify';
import { TIMEZONES, niceDate, perDay, plan, toMin, zoneForState } from '@/lib/send/schedule';

const sum = (rows) => rows.reduce((a, g) => a + g.n, 0);
const tally = (rows, key) => Object.entries(rows.reduce((a, g) => ({ ...a, [g[key]]: (a[g[key]] || 0) + g.n }), {})).sort((a, b) => b[1] - a[1]);
// The clock of the state most of these leads are in.
const zoneOf = (rows) => zoneForState(tally(rows.filter((g) => g.state), 'state')[0]?.[0]);

export default function NewCampaignForm({ boxes, groups, dryRun }) {
  const router = useRouter();
  const [f, setF] = useState({ name: '', mailboxId: boxes[0]?.id || '', dailyLimit: 80, windowStart: '09:00', windowEnd: '17:00', timezone: zoneOf(groups) || 'Asia/Karachi', tier: '', maxLeads: 5000, gapMinutes: '', list: '', weekdaysOnly: true, startOn: '' });
  const [issues, setIssues] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const toggle = (i) => setIssues((a) => (a.includes(i) ? a.filter((x) => x !== i) : [...a, i]));

  const inList = groups.filter((g) => !f.list || g.list === f.list);
  const chosen = inList.filter((g) => (!issues.length || g.issues.some((i) => issues.includes(i))) && (!f.tier || g.tier === f.tier));
  const count = Math.min(sum(chosen), parseInt(f.maxLeads) || 5000);
  const box = boxes.find((b) => b.id === f.mailboxId);
  const daily = perDay({ dailyLimit: f.dailyLimit, mailboxLimit: box?.daily_limit, gap: f.gapMinutes, windowStart: f.windowStart, windowEnd: f.windowEnd });
  const schedule = plan(count, { timezone: f.timezone, windowStart: f.windowStart, windowEnd: f.windowEnd, weekdaysOnly: f.weekdaysOnly, startOn: f.startOn || null }, daily);
  const states = tally(inList.filter((g) => g.state), 'state');
  const gap = f.gapMinutes || Math.max(1, Math.round((toMin(f.windowEnd) - toMin(f.windowStart)) / Math.max(1, daily)) || 1);

  // Picking a list fills in what follows from it: the name and the time zone.
  function pickList(e) {
    const list = e.target.value;
    setF((s) => ({ ...s, list, name: !s.name || s.name === s.list ? list : s.name, timezone: zoneOf(groups.filter((g) => !list || g.list === list)) || s.timezone }));
  }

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
        <div style={{ fontWeight: 500, marginBottom: 14 }}>Who to contact</div>
        <div className="gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(240px,100%),1fr))' }}>
          <label className="fl">List<select className="inp" value={f.list} onChange={pickList}><option value="">All lists ({sum(groups).toLocaleString()} ready)</option>{tally(groups.filter((g) => g.list), 'list').map(([l, n]) => <option key={l} value={l}>{l} ({n.toLocaleString()} ready)</option>)}</select></label>
          <label className="fl">Campaign name<input className="inp" value={f.name} onChange={set('name')} placeholder="e.g. Houston manufacturers" /></label>
          <label className="fl">Send from<select className="inp" value={f.mailboxId} onChange={set('mailboxId')}>{boxes.map((b) => <option key={b.id} value={b.id}>{b.display_name ? `${b.display_name} <${b.address}>` : b.address}</option>)}</select></label>
        </div>
        <div className="fl" style={{ marginTop: 16 }}><span>Only leads with any of these problems (none selected = all)</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {ISSUES.map((i) => <button key={i} type="button" className={`tg${issues.includes(i) ? ' on' : ''}`} style={{ cursor: 'pointer', padding: '6px 14px' }} onClick={() => toggle(i)}>{ISSUE_LABEL[i]}</button>)}
          </div>
        </div>
        <div className="gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(200px,100%),1fr))', marginTop: 16 }}>
          <label className="fl">Tier<select className="inp" value={f.tier} onChange={set('tier')}><option value="">Any</option><option value="A">A only</option><option value="B">B only</option></select></label>
          <label className="fl">At most<input className="inp" type="number" min="1" max="5000" value={f.maxLeads} onChange={set('maxLeads')} /></label>
        </div>
      </div>

      <div className="cd">
        <div style={{ fontWeight: 500, marginBottom: 4 }}>What they’ll get</div>
        <p className="sub" style={{ margin: '0 0 10px' }}>Each lead gets the email and portfolio that match its website’s problems.</p>
        {count === 0 && <p className="sub">No ready leads match. Import a list or clear a filter.</p>}
        {tally(chosen, 'label').map(([label, n]) => <div key={label} className="rw" style={{ gridTemplateColumns: 'minmax(0,1fr) auto' }}><span>{label}</span><span className="sub">{n.toLocaleString()}</span></div>)}
      </div>

      <div className="cd">
        <div style={{ fontWeight: 500, marginBottom: 14 }}>When</div>
        <div className="gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(170px,100%),1fr))' }}>
          <label className="fl">Time zone<select className="inp" value={f.timezone} onChange={set('timezone')}>{TIMEZONES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label className="fl">From<input className="inp" type="time" value={f.windowStart} onChange={set('windowStart')} /></label>
          <label className="fl">Until<input className="inp" type="time" value={f.windowEnd} onChange={set('windowEnd')} /></label>
          <label className="fl">Start date (optional)<input className="inp" type="date" value={f.startOn} onChange={set('startOn')} /></label>
          <label className="fl">Emails per day<input className="inp" type="number" min="1" max="500" value={f.dailyLimit} onChange={set('dailyLimit')} /></label>
          <label className="fl">Gap in minutes<input className="inp" type="number" min="1" max="1440" value={f.gapMinutes} onChange={set('gapMinutes')} placeholder="Auto" /></label>
        </div>
        <label className="chk" style={{ marginTop: 14 }}><input type="checkbox" checked={f.weekdaysOnly} onChange={(e) => setF((s) => ({ ...s, weekdaysOnly: e.target.checked }))} />Weekdays only</label>
        {states.length > 0 && <p className="sub" style={{ margin: '12px 0 0' }}>Time zone follows where the leads are ({states.slice(0, 3).map(([s, n]) => `${s} ${n}`).join(', ')}).{states.length > 1 && zoneForState(states[0][0]) !== zoneForState(states[1][0]) ? ' This mixes time zones; one campaign per list times each better.' : ''}</p>}
        {schedule && (
          <p role="status" style={{ margin: '14px 0 0', color: '#D7C9FA' }}>
            {count.toLocaleString()} email{count === 1 ? '' : 's'}, up to {daily} a day, about one every {gap} min · {schedule.startsNow ? 'starts as soon as you press Start' : `starts ${niceDate(schedule.first)} at ${f.windowStart}`} · {schedule.days} sending day{schedule.days === 1 ? '' : 's'}, finishing about {niceDate(schedule.last)}
          </p>
        )}
        <p className="sub" style={{ margin: '10px 0 0' }}>Each email links to the lead’s website audit. We check addresses before sending and skip failed checks. Bounces show a warning and sending continues. Leads imported later are not added to this campaign.</p>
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
