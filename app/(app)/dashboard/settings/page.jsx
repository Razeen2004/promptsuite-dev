import { requireUser } from '@/lib/auth/session';
import { query } from '@/lib/db';
import { appUrl } from '@/lib/mail/client';

export const metadata = { title: 'Resend & settings' };
export const dynamic = 'force-dynamic';

const code = { fontFamily: "var(--f-mono),'IBM Plex Mono',monospace", fontSize: 12, color: '#b4b2bd', overflow: 'hidden', textOverflow: 'ellipsis' };

function Row({ label, ok, detail }) {
  return (
    <div className="rw" style={{ gridTemplateColumns: 'minmax(0,1fr) auto' }}>
      <div style={{ minWidth: 0 }}><span>{label}</span>{detail && <div style={{ ...code, marginTop: 3 }}>{detail}</div>}</div>
      <span className={`tg ${ok ? 'on' : 'wn'}`}>{ok ? 'Ready' : 'Missing'}</span>
    </div>
  );
}

export default async function SettingsPage() {
  await requireUser();
  const [{ rows: [t] }, { rows: [ev] }] = await Promise.all([
    query("select (select count(*)::int from suppressions) sup, (select count(*)::int from messages where direction = 'out' and created_at >= now() - interval '24 hours') sent24"),
    query("select type, created_at from webhook_events order by created_at desc limit 1"),
  ]);
  const key = !!process.env.RESEND_API_KEY;
  const hook = !!process.env.RESEND_WEBHOOK_SECRET;

  return (
    <div className="vw gr" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(420px,100%),1fr))', alignItems: 'start' }}>
      <div style={{ display: 'grid', gap: 20 }}>
        <div className="cd">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}><div style={{ fontWeight: 500 }}>Resend connection</div><span className={`tg ${key ? 'on' : 'wn'}`}>{key ? 'Connected' : 'Dry run'}</span></div>
          <p className="sub" style={{ margin: '0 0 8px' }}>{key ? 'Emails are really sent through Resend.' : 'No API key is set, so campaigns prepare and log emails but nothing leaves the server.'}</p>
          <Row label="RESEND_API_KEY" ok={key} />
          <Row label="RESEND_WEBHOOK_SECRET" ok={hook} />
          <Row label="MAIL_ADDRESS (email footer, optional)" ok detail={process.env.MAIL_ADDRESS || 'Not set'} />
          <Row label="APP_URL (used in links and the logo)" ok={!!process.env.APP_URL} detail={appUrl()} />
          <Row label="APP_SECRET (signs audit and unsubscribe links)" ok={!!process.env.APP_SECRET} />
          <Row label="Email verification" ok detail="Address format and domain routing" />
          <p className="sub">Checks use DNS and require no credits. A working domain cannot confirm whether an individual mailbox exists.</p>
          <p className="sub" style={{ margin: '14px 0 0' }}>These are set as environment variables on the server (Easypanel → Environment), never in the browser.</p>
        </div>
      </div>
      <div style={{ display: 'grid', gap: 20 }}>
        <div className="cd">
          <div style={{ fontWeight: 500, marginBottom: 4 }}>Webhook</div>
          <p style={{ margin: '0 0 8px', color: '#96949F', fontSize: 13 }}>In Resend → Webhooks, add this endpoint and tick these events. Delivery, bounce and complaint updates come back here. Replies are also checked every 30 seconds without it, for domains with receiving turned on in Resend.</p>
          <div className="rw" style={{ gridTemplateColumns: 'minmax(0,1fr)' }}><span style={{ ...code, color: '#F2F0F5' }}>{appUrl()}/api/webhooks/resend</span></div>
          {['email.delivered', 'email.bounced', 'email.complained', 'email.received', 'email.failed', 'email.suppressed'].map((e) => (
            <div key={e} className="rw" style={{ gridTemplateColumns: 'minmax(0,1fr) auto' }}><span style={{ ...code, color: '#F2F0F5' }}>{e}</span><span className={`tg ${ev ? 'on' : ''}`}>{ev ? 'Used' : 'Add'}</span></div>
          ))}
          <p className="sub" style={{ margin: '12px 0 0' }}>{ev ? `Last event: ${ev.type} · ${new Date(ev.created_at).toLocaleString('en-GB')}` : 'No events received yet.'}</p>
        </div>
        <div className="cd">
          <div style={{ fontWeight: 500, marginBottom: 12 }}>Sending rules</div>
          <div style={{ display: 'grid', gap: 14, color: '#c9c7d1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><span>Sent in the last 24 hours</span><span className="tg on">{t.sent24}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><span>Suppressed addresses (never emailed)</span><span className="tg">{t.sup}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><span>When an email bounces</span><span className="tg on">Warn and continue</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><span>Unsubscribe link in every email</span><span className="tg on">Always</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><span>Stop emailing a lead once they reply</span><span className="tg on">Always</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
