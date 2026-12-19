'use client';
import { useState } from 'react';
import { SERVICES, validate } from '@/lib/contact';

const BUDGETS = ['Under $5k', '$5k – $15k', '$15k – $40k', '$40k+'];
const empty = { name: '', email: '', company: '', message: '', budget: '', website: '' };

export default function ContactForm() {
  const [v, setV] = useState(empty);
  const [services, setServices] = useState([]);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const set = (k) => (e) => setV((s) => ({ ...s, [k]: e.target.value }));
  const toggle = (s) => setServices((a) => (a.includes(s) ? a.filter((x) => x !== s) : [...a, s]));

  async function onSubmit(e) {
    e.preventDefault();
    const errs = validate(v);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...v, services }) });
      if (res.status === 422) { setErrors((await res.json()).errors || {}); setStatus('idle'); return; }
      if (!res.ok) throw new Error();
      setStatus('sent');
    } catch { setStatus('error'); }
  }

  if (status === 'sent') {
    return (
      <div className="ct-card" role="status" style={{ textAlign: 'left' }}>
        <span className="ok-badge"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 11.5l4 4 8-9" /></svg></span>
        <h2 className="sf" style={{ margin: '24px 0 12px', fontSize: 'clamp(34px,4vw,48px)', lineHeight: 1.05 }}>Thanks, <em>we’ve got it.</em></h2>
        <p style={{ margin: 0, color: '#96949F' }}>We’ll review your message and get back to you shortly.</p>
        <button type="button" className="bt bg" style={{ marginTop: 32, background: 'none', cursor: 'pointer' }} onClick={() => { setV(empty); setServices([]); setStatus('idle'); }}>Send another message</button>
      </div>
    );
  }

  const bad = (k) => (errors[k] ? { 'aria-invalid': 'true', 'aria-describedby': `${k}-err` } : {});
  return (
    <form className="ct-card" onSubmit={onSubmit} noValidate style={{ display: 'grid', gap: 26 }}>
      <div className="two">
        <div className="fld"><label htmlFor="name">Name *</label><input id="name" className="inp" autoComplete="name" placeholder="Your name" value={v.name} onChange={set('name')} {...bad('name')} />{errors.name && <p id="name-err" className="err">{errors.name}</p>}</div>
        <div className="fld"><label htmlFor="email">Email *</label><input id="email" type="email" className="inp" autoComplete="email" placeholder="you@company.com" value={v.email} onChange={set('email')} {...bad('email')} />{errors.email && <p id="email-err" className="err">{errors.email}</p>}</div>
      </div>
      <div className="fld"><label htmlFor="company">Company</label><input id="company" className="inp" autoComplete="organization" placeholder="Company or project name" value={v.company} onChange={set('company')} /></div>
      <fieldset className="chips fld">
        <legend>What do you need?</legend>
        <div className="chips">{SERVICES.map((s) => (<label key={s} className="chip"><input type="checkbox" checked={services.includes(s)} onChange={() => toggle(s)} /><span>{s}</span></label>))}</div>
      </fieldset>
      <div className="fld"><label htmlFor="budget">Budget</label>
        <select id="budget" className="inp" value={v.budget} onChange={set('budget')} style={{ backgroundImage: 'linear-gradient(45deg,transparent 50%,#96949F 50%),linear-gradient(135deg,#96949F 50%,transparent 50%)', backgroundPosition: 'calc(100% - 22px) 52%,calc(100% - 17px) 52%', backgroundSize: '5px 5px', backgroundRepeat: 'no-repeat', paddingRight: 40 }}>
          <option value="">Select a range (optional)</option>{BUDGETS.map((b) => <option key={b}>{b}</option>)}
        </select></div>
      <div className="fld"><label htmlFor="message">Tell us about your project *</label><textarea id="message" className="inp" rows={5} placeholder="Where is your business today, and where do you want it to go?" value={v.message} onChange={set('message')} {...bad('message')} />{errors.message && <p id="message-err" className="err">{errors.message}</p>}</div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={v.website} onChange={set('website')} style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
        <button type="submit" className="bt bp sub" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}<i><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg></i></button>
        {status === 'error' && <p className="err" role="alert">Something went wrong. Please try again.</p>}
      </div>
    </form>
  );
}
