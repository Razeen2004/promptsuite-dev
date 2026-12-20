'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Logo from './Logo';

const ic = { width: 18, height: 18, viewBox: '0 0 18 18', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

const NAV = [
  { href: '/dashboard', label: 'Campaigns', icon: <svg {...ic}><path d="M2 9l14-6-5 13-2.5-5.5z" /></svg> },
  { href: '/dashboard/inbox', label: 'Inbox', badge: 3, icon: <svg {...ic}><path d="M2 10l2-6h10l2 6v4H2z" /><path d="M2 10h4l1 2h4l1-2h4" /></svg> },
  { href: '/dashboard/contacts', label: 'Contacts & CRM', icon: <svg {...ic}><circle cx="9" cy="6" r="3" /><path d="M3 15c.8-3 3-4.5 6-4.5s5.2 1.5 6 4.5" /></svg> },
  { href: '/dashboard/mailboxes', label: 'Mailboxes', icon: <svg {...ic}><rect x="2" y="4" width="14" height="10" rx="2" /><path d="M2.5 5l6.5 5 6.5-5" /></svg> },
  { href: '/dashboard/templates', label: 'Templates', icon: <svg {...ic}><rect x="2.5" y="2.5" width="13" height="13" rx="2" /><path d="M2.5 7h13M7 7v8.5" /></svg> },
  { href: '/dashboard/users', label: 'Team', admin: true, icon: <svg {...ic}><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="13" cy="7.5" r="2" /><path d="M2 15c.5-2.6 2.3-4 4.5-4s4 1.4 4.5 4M11.5 11.2c.5-.1.9-.2 1.5-.2 1.8 0 3 1.1 3.5 3.5" /></svg> },
  { href: '/dashboard/settings', label: 'Resend & settings', icon: <svg {...ic}><circle cx="9" cy="9" r="2.5" /><path d="M9 1.5v2M9 14.5v2M1.5 9h2M14.5 9h2M3.7 3.7l1.4 1.4M12.9 12.9l1.4 1.4M3.7 14.3l1.4-1.4M12.9 5.1l1.4-1.4" /></svg> },
];

const TITLES = {
  '/dashboard': 'Campaigns',
  '/dashboard/campaigns/new': 'New campaign',
  '/dashboard/inbox': 'Inbox',
  '/dashboard/contacts': 'Contacts & CRM',
  '/dashboard/mailboxes': 'Mailboxes',
  '/dashboard/templates': 'Email templates',
  '/dashboard/settings': 'Resend & settings',
  '/dashboard/users': 'Team',
};

export default function Shell({ children, user }) {
  const router = useRouter();
  async function signOut() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
    router.refresh();
  }
  const path = (usePathname() || '/dashboard').replace(/\/$/, '') || '/dashboard';
  const isInbox = path === '/dashboard/inbox';
  const active = path.startsWith('/dashboard/campaigns') ? '/dashboard' : path;

  return (
    <div className="ap">
      {!isInbox && (
        <aside className="sb">
          <Link href="/dashboard" className="brand" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 8px 18px' }}>
            <Logo />
            <div>
              <div style={{ fontWeight: 500, fontSize: 15.5, letterSpacing: '-.01em', lineHeight: 1.1 }}>PromptSuite</div>
              <div className="mo" style={{ fontSize: 9.5, marginTop: 3 }}>Outreach</div>
            </div>
          </Link>

          {NAV.filter((n) => !n.admin || user?.role === 'admin').map((n) => (
            <Link key={n.href} href={n.href} className={`nv${active === n.href ? ' on' : ''}`} aria-current={active === n.href ? 'page' : undefined}>
              {n.icon}{n.label}
              {n.badge && <span className="tg on" style={{ marginLeft: 'auto', padding: '1px 8px' }}>{n.badge}</span>}
            </Link>
          ))}

          <div className="hide" style={{ marginTop: 'auto', display: 'grid', gap: 12 }}>
            <div className="cd" style={{ padding: 14 }}>
              <div className="mo" style={{ marginBottom: 10 }}>Today</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><span>Sent</span><span style={{ fontWeight: 500 }}>62 / 80</span></div>
              <div className="bar" style={{ marginTop: 8 }}><i style={{ width: '77.5%' }} /></div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#96949F', padding: '0 4px' }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#BCA5F5', boxShadow: '0 0 0 4px rgba(188,165,245,.15)' }} />
              Resend connected · promptsuite.com
            </div>
            <div style={{ padding: '0 4px', fontSize: 12.5, color: '#96949F', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}<span className="mo" style={{ fontSize: 9.5, marginLeft: 8 }}>{user?.role}</span></div>
            <button type="button" className="nv" style={{ height: 36 }} onClick={signOut}>
              <svg {...ic}><path d="M7 3H4a1.5 1.5 0 0 0-1.5 1.5v9A1.5 1.5 0 0 0 4 15h3M11 12l3.5-3L11 6M14.5 9H7" /></svg>Sign out
            </button>
          </div>
        </aside>
      )}

      <main className="mnc">
        <div className="tbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {isInbox && (
              <Link href="/dashboard" className="bt">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 2L4 7l5 5" /></svg>Back to dashboard
              </Link>
            )}
            <h1 className="sf" style={{ margin: 0, fontSize: 30, lineHeight: 1 }}>{TITLES[path] || 'Dashboard'}</h1>
          </div>
          <div className="tb-r" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <label className="fl" style={{ display: 'block' }}>
              <span style={{ position: 'absolute', left: -9999 }}>Search</span>
              <input className="inp" type="search" placeholder="Search contacts, emails…" style={{ width: 240, height: 38 }} />
            </label>
            <Link href="/dashboard/campaigns/new" className="bt p">
              <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" aria-hidden="true"><path d="M7 1v12M1 7h12" /></svg>New campaign
            </Link>
          </div>
        </div>
        <div className="pgc">{children}</div>
      </main>
    </div>
  );
}
