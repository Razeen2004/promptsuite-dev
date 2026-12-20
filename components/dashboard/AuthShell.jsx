import Link from 'next/link';
import Logo from './Logo';

export default function AuthShell({ children }) {
  return (
    <div className="au">
      <div className="au-f">
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, width: 'fit-content' }}>
          <Logo />
          <span>
            <span style={{ display: 'block', fontWeight: 500, fontSize: 15.5, letterSpacing: '-.01em', lineHeight: 1.1 }}>PromptSuite</span>
            <span className="mo" style={{ display: 'block', fontSize: 9.5, marginTop: 3 }}>Outreach</span>
          </span>
        </Link>
        <div className="au-in">{children}</div>
        <div className="mo" style={{ fontSize: 10.5 }}>© {new Date().getFullYear()} PromptSuite · <Link href="/privacy" style={{ textDecoration: 'underline' }}>Privacy</Link> · <Link href="/terms" style={{ textDecoration: 'underline' }}>Terms</Link></div>
      </div>

      <aside className="au-art" aria-hidden="true">
        <svg className="big" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="26" fill="none" stroke="#4a4a5a" strokeWidth=".3" />
          <circle cx="32" cy="32" r="18" fill="none" stroke="#2f2f3a" strokeWidth=".25" />
          <g className="orb">
            <path d="M15.3 12.1 A26 26 0 0 1 51.9 15.3" fill="none" stroke="url(#trA)" strokeWidth="3" strokeLinecap="round" />
            <path d="M48.7 51.9 A26 26 0 0 1 12.1 48.7" fill="none" stroke="url(#trB)" strokeWidth="3" strokeLinecap="round" />
            <circle cx="51.9" cy="15.3" r="3.2" fill="url(#og)" />
            <circle cx="12.1" cy="48.7" r="3.2" fill="url(#og)" />
          </g>
          <circle cx="32" cy="32" r="1.6" fill="#E9E0FF" />
        </svg>
        <div className="au-stat">
          <span className="tg on">62 / 80 sent today</span>
          <span className="tg">11 replies</span>
        </div>
        <blockquote className="sf">Outreach that feels <em>personal</em>, sent at a pace that keeps you safe.</blockquote>
        <div className="mo">Campaigns · Inbox · CRM</div>
      </aside>
    </div>
  );
}
