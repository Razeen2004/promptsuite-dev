'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Header() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (!open) return;
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    const rs = () => window.innerWidth > 900 && setOpen(false);
    window.addEventListener('keydown', esc);
    window.addEventListener('resize', rs);
    return () => { window.removeEventListener('keydown', esc); window.removeEventListener('resize', rs); document.documentElement.style.overflow = ''; };
  }, [open]);
  const links = [['Services', '/#services'], ['Our Work', '/#work'], ['Process', '/#process'], ['About', '/about'], ['Contact', '/contact']];
  return (
    <>
<header style={{position:"sticky",top:"0",zIndex:"50",background:"rgba(9,9,11,.84)",backdropFilter:"blur(14px)",WebkitBackdropFilter:"blur(14px)",borderBottom:"1px solid #24242D"}}>
<div className="w hd-in">
<Link href="/" aria-label="PromptSuite home" style={{display:"flex",alignItems:"center",gap:"11px"}}><svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true" style={{flex:"none"}}><circle cx="32" cy="32" r="26" fill="none" stroke="#4a4a5a" strokeWidth=".8"></circle><g><animateTransform attributeName="transform" type="rotate" from="0 32 32" to="360 32 32" dur="46s" repeatCount="indefinite" /><path d="M15.3 12.1 A26 26 0 0 1 51.9 15.3" fill="none" stroke="url(#trA)" strokeWidth="6" strokeLinecap="round" filter="url(#fbS)"></path><path d="M48.7 51.9 A26 26 0 0 1 12.1 48.7" fill="none" stroke="url(#trB)" strokeWidth="6" strokeLinecap="round" filter="url(#fbS)"></path><circle cx="51.9" cy="15.3" r="6.5" fill="url(#og)"></circle><circle cx="12.1" cy="48.7" r="6.5" fill="url(#og)"></circle></g><circle cx="32" cy="32" r="3.2" fill="#E9E0FF"></circle></svg><span style={{fontSize:"19px",fontWeight:"500",letterSpacing:"-.02em"}}>PromptSuite</span></Link>
<nav className="dn" aria-label="Primary" style={{display:"flex",gap:"38px",fontSize:"14.5px"}}><Link className="nl" href="/#services">Services</Link><Link className="nl" href="/#work">Our Work</Link><Link className="nl" href="/#process">Process</Link><Link className="nl" href="/about">About</Link><Link className="nl" href="/contact">Contact</Link></nav>
<div style={{display:"flex",alignItems:"center",gap:"10px"}}><a className="bs" href="mailto:support@promptsuite.dev?subject=Book%20a%20call">Book a Call</a>
<button type="button" className="mb" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}><span className="mb-t">{open ? 'Close' : 'Menu'}</span><span className="mb-i" aria-hidden="true"><i /><i /></span></button></div>
</div>
<div id="mobile-menu" className={'mp' + (open ? ' open' : '')} aria-hidden={!open} inert={!open}>
  <nav aria-label="Mobile" className="mp-in">
    {links.map(([t, h], i) => (
      <Link key={h} href={h} className="mp-l" style={{ '--i': i }} onClick={() => setOpen(false)}><span className="mo">0{i + 1}</span><span className="sf">{t}</span><svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg></Link>
    ))}
    <Link href="/contact" className="bt bp mp-cta" style={{ '--i': 6 }} onClick={() => setOpen(false)}>Start a Project<i><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg></i></Link>
  </nav>
</div>
</header>
    </>
  );
}
