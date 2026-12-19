import Link from 'next/link';
import FooterWordmark from './FooterWordmark';

export default function Footer() {
  return (
    <>
<footer className="sec" style={{background:"#0b0b0e"}}>
<div className="w sp" style={{"--pt":"96px","--pb":"0px",overflow:"hidden"}}>
<div className="g ft-grid" style={{rowGap:"48px"}}>
<div style={{gridColumn:"1/span 4"}}><Link href="/" style={{display:"flex",alignItems:"center",gap:"11px"}} aria-label="PromptSuite home"><svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true" style={{flex:"none"}}><circle cx="32" cy="32" r="26" fill="none" stroke="#4a4a5a" strokeWidth=".8"></circle><g><animateTransform attributeName="transform" type="rotate" from="0 32 32" to="360 32 32" dur="46s" repeatCount="indefinite" /><path d="M15.3 12.1 A26 26 0 0 1 51.9 15.3" fill="none" stroke="url(#trA)" strokeWidth="6" strokeLinecap="round" filter="url(#fbS)"></path><path d="M48.7 51.9 A26 26 0 0 1 12.1 48.7" fill="none" stroke="url(#trB)" strokeWidth="6" strokeLinecap="round" filter="url(#fbS)"></path><circle cx="51.9" cy="15.3" r="6.5" fill="url(#og)"></circle><circle cx="12.1" cy="48.7" r="6.5" fill="url(#og)"></circle></g><circle cx="32" cy="32" r="3.2" fill="#E9E0FF"></circle></svg><span style={{fontSize:"19px",fontWeight:"500",letterSpacing:"-.02em"}}>PromptSuite</span></Link>
<p style={{margin:"22px 0 0",color:"#96949F",fontSize:"15.5px",maxWidth:"320px"}}>PromptSuite builds connected digital systems for modern businesses: websites, marketing, AI agents and custom CRM, working as one.</p></div>
<div style={{gridColumn:"6/span 2"}}><div className="mo" style={{color:"#96949F",marginBottom:"18px"}}>Services</div><div style={{display:"grid",gap:"11px",fontSize:"15px"}}><Link className="nl" href="/#services">Website Design &amp; Development</Link><Link className="nl" href="/#services">AI Agents &amp; Business Automation</Link><Link className="nl" href="/#services">Social Media Marketing</Link><Link className="nl" href="/#services">Lead Generation &amp; Conversion</Link><Link className="nl" href="/#services">Custom CRM &amp; Integrations</Link></div></div>
<div style={{gridColumn:"8/span 2"}}><div className="mo" style={{color:"#96949F",marginBottom:"18px"}}>Company</div><div style={{display:"grid",gap:"11px",fontSize:"15px"}}><Link className="nl" href="/about">About</Link><Link className="nl" href="/#work">Our Work</Link><Link className="nl" href="/#process">Process</Link><Link className="nl" href="/contact">Contact</Link></div></div>
<div style={{gridColumn:"10/span 3"}}><div className="mo" style={{color:"#96949F",marginBottom:"18px"}}>Contact</div><div style={{display:"grid",gap:"11px",fontSize:"15px",color:"#c9c7d1"}}><a className="nl" href="mailto:support@promptsuite.dev" style={{color:"#c9c7d1"}}>support@promptsuite.dev</a><span>United States</span></div>
<div style={{display:"flex",flexWrap:"wrap",gap:"8px 20px",marginTop:"22px",fontSize:"15px"}}><a className="nl" href="#">LinkedIn</a><a className="nl" href="#">Instagram</a><a className="nl" href="#">X</a><a className="nl" href="#">YouTube</a></div></div>
</div>
<div className="ft-bar" style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:"12px 28px",marginTop:"80px",paddingTop:"24px",borderTop:"1px solid #24242D",color:"#96949F",fontSize:"14px"}}><span>© 2026 PromptSuite. All rights reserved.</span><span style={{display:"flex",gap:"26px"}}><Link className="nl" href="/privacy">Privacy Policy</Link><Link className="nl" href="/terms">Terms of Service</Link></span></div>
<FooterWordmark />
</div>
</footer>
    </>
  );
}
