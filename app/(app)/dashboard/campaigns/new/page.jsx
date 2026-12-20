import Link from 'next/link';

export const metadata = { title: 'New campaign' };
const map = { fontFamily: "var(--f-mono),'IBM Plex Mono',monospace", fontSize: 12.5, color: '#b4b2bd' };

export default function NewCampaignPage() {
  return (
    <div className="vw" style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <span className="tg on">1 · Upload CSV</span><span className="tg on">2 · Map columns</span><span className="tg on">3 · Write email</span><span className="tg">4 · Schedule</span>
      </div>
      <div className="gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(420px,100%),1fr))', alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="cd">
            <div style={{ fontWeight: 500, marginBottom: 14 }}>Contacts</div>
            <div style={{ border: '1px dashed #3a3a46', borderRadius: 12, padding: 22, display: 'flex', alignItems: 'center', gap: 16, background: '#0f0f13', flexWrap: 'wrap' }}>
              <svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke="#BCA5F5" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 23V7M11 13l6-6 6 6" /><path d="M5 24v3h24v-3" /></svg>
              <div style={{ flex: 1, minWidth: 160 }}><div style={{ fontWeight: 500 }}>leads-december.csv</div><div className="sub">1,240 rows · 1,231 valid emails · 9 duplicates removed</div></div>
              <button type="button" className="bt">Replace file</button>
            </div>
            <div className="mo" style={{ margin: '20px 0 6px' }}>Match your columns</div>
            {[['email', 'Email address', 1], ['first_name', 'First name', 1], ['company', 'Company', 1], ['website', 'Custom field', 0]].map(([a, b, on], i) => (
              <div key={a} className="rw" style={{ gridTemplateColumns: '1fr 24px 1fr', borderTop: i ? undefined : 0 }}>
                <span style={map}>{a}</span><span style={{ color: '#96949F' }}>→</span><span className={`tg${on ? ' on' : ''}`} style={{ justifySelf: 'start' }}>{b}</span>
              </div>
            ))}
          </div>
          <div className="cd">
            <div style={{ fontWeight: 500, marginBottom: 14 }}>Schedule</div>
            <div className="gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(160px,100%),1fr))' }}>
              <label className="fl">Emails per day<input className="inp" type="text" defaultValue="80" /></label>
              <label className="fl">Send window<input className="inp" type="text" defaultValue="09:00 – 17:00 PKT" /></label>
              <label className="fl">Start<input className="inp" type="text" defaultValue="21 Dec 2026" /></label>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 18, color: '#b4b2bd' }}><span className="tgl" />Add an unsubscribe link and pause automatically if bounces pass 5%</div>
            <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid #24242D', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div><div className="sf" style={{ fontSize: 24, lineHeight: 1.1 }}>16 sending days</div><div className="sub">1,231 contacts, finishes 5 Jan</div></div>
              <div style={{ display: 'flex', gap: 10 }}><button type="button" className="bt">Save draft</button><Link href="/dashboard" className="bt p">Start campaign</Link></div>
            </div>
          </div>
        </div>

        <div className="cd">
          <div style={{ fontWeight: 500, marginBottom: 14 }}>Email</div>
          <div style={{ display: 'grid', gap: 14 }}>
            <label className="fl">From<select className="inp"><option>outreach@promptsuite.com</option><option>sales@promptsuite.com</option><option>hello@promptsuite.com</option></select></label>
            <label className="fl">Subject<input className="inp" type="text" defaultValue="A quick idea for {company}’s website" /></label>
            <div className="fl"><span>Message</span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 2 }}><span className="tg on">{'{first_name}'}</span><span className="tg on">{'{company}'}</span><span className="tg">{'{website}'}</span></div>
              <textarea className="inp" rows={11} defaultValue={'Hi {first_name},\n\nI had a look at {company}’s website and noticed a few quick wins that could bring you more enquiries.\n\nWe build websites, AI agents and CRM systems that work together. If it’s useful, I can send a short outline of what I’d change.\n\nWorth a quick chat this week?\n\nRazeen\nPromptSuite'} />
            </div>
            <div style={{ border: '1px solid #24242D', borderRadius: 10, padding: 14, background: '#0f0f13' }}>
              <div className="mo" style={{ marginBottom: 8 }}>Preview · Amelia Hart</div>
              <div style={{ fontSize: 13.5, color: '#c9c7d1', lineHeight: 1.6 }}>Hi Amelia, I had a look at Hart &amp; Co Dental’s website and noticed a few quick wins…</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
