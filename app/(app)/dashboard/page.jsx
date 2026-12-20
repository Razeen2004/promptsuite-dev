export const metadata = { title: 'Campaigns' };

const num = { fontSize: 44, lineHeight: 1.1, marginTop: 8 };
const hint = { color: '#96949F', fontSize: 12.5, marginTop: 20 };

const ACTIVITY = [
  ['on', '↩', <><b style={{ fontWeight: 500 }}>Daniel Ortiz</b> replied</>, '“Yes, we’re looking for a rebuild…”', '12m'],
  ['wn', '!', <><b style={{ fontWeight: 500 }}>info@brightsmile.example</b> bounced</>, 'Mailbox does not exist · removed', '41m'],
  ['', '→', <>Batch of 20 sent</>, 'Delivered by Resend, 20 of 20', '1h'],
  ['on', '↩', <><b style={{ fontWeight: 500 }}>Priya Nair</b> replied</>, '“Can you send examples of your work?”', '2h'],
];

const QUEUE = [
  ['Amelia Hart', 'Hart & Co Dental', 'amelia@hartdental.example'],
  ['Marcus Webb', 'Webb Logistics', 'marcus@webblogistics.example'],
  ['Sara Qureshi', 'Qureshi Interiors', 'sara@qureshiinteriors.example'],
];

export default function CampaignPage() {
  return (
    <div className="vw" style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h2 className="sf" style={{ margin: 0, fontSize: 36, lineHeight: 1 }}>Web design outreach, December</h2>
            <span className="tg on">Running</span>
          </div>
          <p style={{ margin: '8px 0 0', color: '#96949F' }}>leads-december.csv · sending as outreach@promptsuite.com · 80 emails a day, 09:00–17:00 PKT</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}><button type="button" className="bt">Pause</button><button type="button" className="bt">Edit email</button></div>
      </div>

      <div className="gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(200px,100%),1fr))' }}>
        <div className="cd"><div className="mo">Sent today</div><div className="sf" style={num}>62<span style={{ color: '#6f6d79', fontSize: 26 }}> / 80</span></div><div className="bar" style={{ marginTop: 12 }}><i style={{ width: '77.5%' }} /></div><div className="sub" style={{ marginTop: 8 }}>18 left, next batch 14:30</div></div>
        <div className="cd"><div className="mo">In queue</div><div className="sf" style={num}>1,018</div><div style={hint}>Finishes around 2 Jan at this pace</div></div>
        <div className="cd"><div className="mo">Replies</div><div className="sf" style={num}>11</div><div style={hint}>3 waiting for your answer</div></div>
        <div className="cd"><div className="mo">Bounced</div><div className="sf" style={num}>3</div><div style={hint}>Removed from the queue automatically</div></div>
      </div>

      <div className="gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(380px,100%),1fr))' }}>
        <div className="cd">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div style={{ fontWeight: 500 }}>Sending schedule</div><span className="mo">80 per day</span></div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 150, marginTop: 22, borderBottom: '1px solid #24242D' }}>
            <div style={{ flex: 1, height: '100%', background: '#BCA5F5', borderRadius: '4px 4px 0 0' }} />
            <div style={{ flex: 1, height: '100%', background: '#BCA5F5', borderRadius: '4px 4px 0 0' }} />
            <div style={{ flex: 1, height: '100%', background: 'linear-gradient(to top,#BCA5F5 77.5%,#2a2a34 77.5%)', borderRadius: '4px 4px 0 0' }} />
            {Array.from({ length: 7 }, (_, i) => <div key={i} style={{ flex: 1, height: '100%', border: '1px dashed #3a3a46', borderBottom: 0, borderRadius: '4px 4px 0 0' }} />)}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }} className="mo"><span>18 Dec</span><span>Today</span><span>Planned</span></div>
        </div>

        <div className="cd">
          <div style={{ fontWeight: 500, marginBottom: 6 }}>Recent activity</div>
          {ACTIVITY.map(([k, icon, title, sub, t], i) => (
            <div key={i} className="rw" style={{ gridTemplateColumns: '28px 1fr auto' }}>
              <span className={`tg ${k}`} style={{ padding: '3px 6px' }}>{icon}</span>
              <div>{title}<div className="sub">{sub}</div></div>
              <span className="mo">{t}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="cd">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}><div style={{ fontWeight: 500 }}>Next in queue</div><span className="mo">Goes out at 14:30</span></div>
        {QUEUE.map(([n, c, e]) => (
          <div key={e} className="rw" style={{ gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1.4fr) auto' }}>
            <div><b style={{ fontWeight: 500 }}>{n}</b><div className="sub">{c}</div></div>
            <span style={{ color: '#b4b2bd', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e}</span>
            <span className="tg">Queued</span>
          </div>
        ))}
      </div>
    </div>
  );
}
