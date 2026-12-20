export const metadata = { title: 'Resend & settings' };

const code = { fontFamily: "var(--f-mono),'IBM Plex Mono',monospace", fontSize: 12, color: '#b4b2bd', overflow: 'hidden', textOverflow: 'ellipsis' };

export default function SettingsPage() {
  return (
    <div className="vw gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(420px,100%),1fr))', alignItems: 'start' }}>
      <div style={{ display: 'grid', gap: 20 }}>
        <div className="cd">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}><div style={{ fontWeight: 500 }}>Resend connection</div><span className="tg on">Connected</span></div>
          <label className="fl">API key<input className="inp mono" type="text" defaultValue="re_••••••••••••••••••••••" readOnly /></label>
          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}><button type="button" className="bt">Test connection</button><button type="button" className="bt">Replace key</button></div>
        </div>
        <div className="cd">
          <div style={{ fontWeight: 500, marginBottom: 4 }}>Sending domain</div>
          <div style={{ color: '#96949F', fontSize: 13, marginBottom: 6 }}>promptsuite.com</div>
          {[['SPF', 'v=spf1 include:amazonses.com ~all'], ['DKIM', 'resend._domainkey'], ['MX', 'Inbound, for replies']].map(([k, v]) => (
            <div key={k} className="rw" style={{ gridTemplateColumns: '70px minmax(0,1fr) auto' }}><span className="mo">{k}</span><span style={code}>{v}</span><span className="tg on">Verified</span></div>
          ))}
        </div>
      </div>
      <div style={{ display: 'grid', gap: 20 }}>
        <div className="cd">
          <div style={{ fontWeight: 500, marginBottom: 4 }}>Webhooks</div>
          <p style={{ margin: '0 0 6px', color: '#96949F', fontSize: 13 }}>Resend tells this dashboard what happened, so replies and bounces show up here.</p>
          {['email.delivered', 'email.bounced', 'email.received (replies)'].map((e) => (
            <div key={e} className="rw" style={{ gridTemplateColumns: 'minmax(0,1fr) auto' }}><span style={{ ...code, color: '#F2F0F5' }}>{e}</span><span className="tg on">Listening</span></div>
          ))}
        </div>
        <div className="cd">
          <div style={{ fontWeight: 500, marginBottom: 12 }}>Sending rules</div>
          <div style={{ display: 'grid', gap: 14, color: '#c9c7d1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}><span>Daily limit</span><span className="tg on">80 emails</span></div>
            {['Pause if bounce rate passes 5%', 'Unsubscribe link in every email', 'Copy every message to archive@promptsuite.com'].map((t) => (
              <div key={t} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}><span>{t}</span><span className="tgl" /></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
