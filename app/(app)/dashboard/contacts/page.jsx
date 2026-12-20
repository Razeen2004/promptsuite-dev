import { CONTACTS } from '@/lib/dashboard-data';

export const metadata = { title: 'Contacts & CRM' };
const cols = 'minmax(0,1.3fr) minmax(0,1.5fr) 110px 120px 90px';

export default function ContactsPage() {
  return (
    <div className="vw" style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <span className="tg on">All · 1,240</span><span className="tg">Queued · 1,018</span><span className="tg">Sent · 208</span><span className="tg">Replied · 11</span><span className="tg">Bounced · 3</span>
      </div>
      <div className="cd" style={{ padding: '6px 20px', overflowX: 'auto' }}>
        <div style={{ minWidth: 760 }}>
          <div className="rw mo" style={{ gridTemplateColumns: cols, borderTop: 0 }}><span>Contact</span><span>Email</span><span>Status</span><span>Stage</span><span>Last</span></div>
          {CONTACTS.map(([n, c, e, s, k, st, t]) => (
            <div key={e} className="rw" style={{ gridTemplateColumns: cols }}>
              <div><b style={{ fontWeight: 500 }}>{n}</b><div className="sub">{c}</div></div>
              <span style={{ color: '#b4b2bd', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e}</span>
              <span className={`tg ${k}`} style={{ justifySelf: 'start' }}>{s}</span>
              <span>{st}</span>
              <span className="mo">{t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
