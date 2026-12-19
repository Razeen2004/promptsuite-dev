import Link from 'next/link';

export default function Hero() {
  return (
    <>
<section id="top" className="sec" style={{borderTop:"0",background:"radial-gradient(55% 40% at 82% 0%,rgba(188,165,245,.11),transparent 70%)"}}>
<div className="w sp" style={{"--pt":"104px","--pb":"96px"}}>
<h1 className="sf" style={{margin:"0",fontSize:"clamp(46px,7.2vw,104px)",lineHeight:".98"}}><span className="mk"><span className="up">We build what</span></span><span className="mk"><em className="up" style={{animationDelay:".14s"}}>moves your business forward.</em></span></h1>
<div className="g hero-sp" style={{marginTop:"56px",alignItems:"end"}}>
<p className="hero-p" style={{gridColumn:"1/span 5",margin:"0",fontSize:"19px",lineHeight:"1.55",color:"#96949F",maxWidth:"460px"}}>Websites, AI agents, marketing and custom CRM systems. Built to work together, designed to grow your business.</p>
<div className="hero-act" style={{gridColumn:"7/span 6",display:"flex",gap:"12px",justifyContent:"flex-end",flexWrap:"wrap"}}><Link className="bt bp" href="/contact">Start a Project<i><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"></path></svg></i></Link><Link className="bt bg" href="/#services">Explore Our Services</Link></div>
</div>

<div className="stg stg-wrap rv" style={{marginTop:"80px"}} role="img" aria-label="Diagram: the PromptSuite orbit symbol at the centre, connected to a website, marketing, an AI agent, a CRM and a sales pipeline.">
<svg className="ln" viewBox="0 0 1296 640" aria-hidden="true">
<g fill="none" stroke="#33333f" strokeWidth="1">
<path d="M330 170 C480 170 500 320 648 320"></path><path d="M330 485 C480 485 500 320 648 320"></path><path d="M966 110 C820 110 800 320 648 320"></path><path d="M966 320 L648 320"></path><path d="M966 530 C820 530 800 320 648 320"></path></g>
<g fill="none" stroke="#BCA5F5" strokeWidth="1.4" strokeLinecap="round" opacity=".75">
<path className="fl" d="M330 170 C480 170 500 320 648 320"></path><path className="fl" d="M330 485 C480 485 500 320 648 320"></path><path className="fl" d="M966 110 C820 110 800 320 648 320"></path><path className="fl" d="M966 320 L648 320"></path><path className="fl" d="M966 530 C820 530 800 320 648 320"></path></g>
<g fill="#BCA5F5"><circle cx="330" cy="170" r="3.5"></circle><circle cx="330" cy="485" r="3.5"></circle><circle cx="966" cy="110" r="3.5"></circle><circle cx="966" cy="320" r="3.5"></circle><circle cx="966" cy="530" r="3.5"></circle></g>
<g fill="#BCA5F5" opacity=".16"><circle cx="330" cy="170" r="9"></circle><circle cx="330" cy="485" r="9"></circle><circle cx="966" cy="110" r="9"></circle><circle cx="966" cy="320" r="9"></circle><circle cx="966" cy="530" r="9"></circle></g>
<g className="fd" fill="#E2D8FD">
<circle r="3"><animateMotion dur="5.5s" repeatCount="indefinite" path="M330 170 C480 170 500 320 648 320"></animateMotion></circle>
<circle r="3"><animateMotion dur="6.5s" begin="1.2s" repeatCount="indefinite" path="M330 485 C480 485 500 320 648 320"></animateMotion></circle>
<circle r="3"><animateMotion dur="5s" begin=".6s" repeatCount="indefinite" path="M648 320 C800 320 820 110 966 110"></animateMotion></circle>
<circle r="3"><animateMotion dur="4.2s" begin="2s" repeatCount="indefinite" path="M648 320 L966 320"></animateMotion></circle>
<circle r="3"><animateMotion dur="6s" begin="1.6s" repeatCount="indefinite" path="M648 320 C800 320 820 530 966 530"></animateMotion></circle></g>
</svg>

<div className="ctr" style={{left:"38.43%",top:"26.56%",width:"23.15%",height:"46.88%"}}><svg viewBox="-150 -150 300 300" width="100%" height="100%" aria-hidden="true"><circle r="54" fill="#0c0c0f"></circle><circle r="142" fill="none" stroke="#22222b"></circle><circle r="112" fill="none" stroke="#33333f" strokeDasharray="2 6"></circle><circle r="78" fill="none" stroke="#2a2a35"></circle><g><animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="46s" repeatCount="indefinite" /><path d="M-72 -85.8 A112 112 0 0 1 85.8 -72" fill="none" stroke="url(#trA)" strokeWidth="26" strokeLinecap="round" filter="url(#fbL)"></path><path d="M72 85.8 A112 112 0 0 1 -85.8 72" fill="none" stroke="url(#trB)" strokeWidth="26" strokeLinecap="round" filter="url(#fbL)"></path><circle cx="85.8" cy="-72" r="14" fill="url(#og)"></circle><circle cx="-85.8" cy="72" r="14" fill="url(#og)"></circle></g><g><animateTransform attributeName="transform" type="rotate" from="360 0 0" to="0 0 0" dur="70s" repeatCount="indefinite" /><circle cx="-78" cy="0" r="4.5" fill="#BCA5F5"></circle><circle cx="-78" cy="0" r="11" fill="#BCA5F5" opacity=".18"></circle></g><circle r="34" fill="url(#gl)"></circle><circle r="6.5" fill="#EDE5FF"></circle></svg></div>

<div className="nd" style={{left:"2.31%",top:"4.69%",width:"23.15%",height:"43.75%"}}><div className="nh"><span className="mo">Website</span><span className="mo">01</span></div><div className="nb">
<div className="bw" style={{position:"absolute",left:".8em",top:".8em",right:"4.8em",bottom:".8em"}}><div className="tb"><i></i><i></i><i></i></div>
<div style={{padding:".9em"}}><div style={{display:"flex",alignItems:"center",gap:".5em"}}><div className="sk sl" style={{width:"1em",height:"1em",borderRadius:"50%"}}></div><div className="sk" style={{width:"2.2em"}}></div><div className="sk" style={{width:"2.2em",marginLeft:"auto"}}></div><div className="sk" style={{width:"2.2em"}}></div></div>
<div className="sf" style={{fontSize:"2.3em",lineHeight:"1",marginTop:"1.1em"}}>Built for <em>growth.</em></div>
<div className="sk" style={{width:"80%",marginTop:".9em"}}></div><div className="sk" style={{width:"56%",marginTop:".5em"}}></div>
<div style={{display:"flex",gap:".5em",marginTop:"1em"}}><div className="sk sl" style={{width:"4em",height:"1.5em",borderRadius:"1em"}}></div><div style={{width:"4em",height:"1.5em",borderRadius:"1em",border:"1px solid #33333f"}}></div></div>
<div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:".5em",marginTop:"1.1em"}}><div style={{height:"3em",borderRadius:".5em",background:"#1c1c24"}}></div><div style={{height:"3em",borderRadius:".5em",background:"#1c1c24"}}></div><div style={{height:"3em",borderRadius:".5em",background:"linear-gradient(135deg,rgba(188,165,245,.35),#1c1c24)"}}></div></div></div></div>
<div style={{position:"absolute",right:".8em",bottom:".8em",width:"3.8em",height:"7.4em",border:"1px solid #3a3a46",borderRadius:".8em",background:"#0e0e12",padding:".7em .5em"}}><div className="sk sl" style={{width:"55%"}}></div><div className="sk" style={{width:"90%",marginTop:".6em",height:"1.6em",background:"#1c1c24"}}></div><div className="sk" style={{width:"80%",marginTop:".5em"}}></div><div className="sk" style={{width:"60%",marginTop:".4em"}}></div><div className="sk sl" style={{width:"100%",height:"1.1em",borderRadius:".6em",marginTop:".9em"}}></div></div>
</div></div>

<div className="nd" style={{left:"2.31%",top:"54.69%",width:"23.15%",height:"42.19%"}}><div className="nh"><span className="mo">Marketing</span><span className="mo">02</span></div><div className="nb">
<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:".7em"}}>
<div style={{aspectRatio:"4/5",borderRadius:".6em",background:"#1a1a22",border:"1px solid #2a2a34",position:"relative",overflow:"hidden"}}><svg viewBox="0 0 100 125" width="100%" height="100%" aria-hidden="true"><circle cx="50" cy="62" r="34" fill="none" stroke="#BCA5F5" strokeWidth=".8" opacity=".7"></circle><circle cx="50" cy="62" r="20" fill="none" stroke="#BCA5F5" strokeWidth=".8" opacity=".45"></circle><circle cx="76" cy="38" r="7" fill="url(#og)"></circle></svg></div>
<div style={{aspectRatio:"4/5",borderRadius:".6em",background:"#BCA5F5",color:"#17121f",padding:".8em",display:"flex",flexDirection:"column",justifyContent:"flex-end"}}><div className="sf" style={{fontSize:"1.9em",lineHeight:".95"}}>Ideas <em>worth</em> sharing.</div></div></div>
<div style={{display:"flex",alignItems:"flex-end",gap:".35em",height:"2.6em",marginTop:".9em"}}><div style={{flex:"1",height:"30%",background:"#2a2a34",borderRadius:".2em"}}></div><div style={{flex:"1",height:"45%",background:"#2a2a34",borderRadius:".2em"}}></div><div style={{flex:"1",height:"38%",background:"#2a2a34",borderRadius:".2em"}}></div><div style={{flex:"1",height:"70%",background:"#3d3552",borderRadius:".2em"}}></div><div style={{flex:"1",height:"60%",background:"#3d3552",borderRadius:".2em"}}></div><div style={{flex:"1",height:"100%",background:"#BCA5F5",borderRadius:".2em"}}></div><div style={{flex:"1",height:"82%",background:"#BCA5F5",borderRadius:".2em"}}></div></div>
</div></div>

<div className="nd" style={{left:"74.54%",top:"3.13%",width:"21.6%",height:"28.13%"}}><div className="nh"><span className="mo">AI Agent</span><span className="mo">03</span></div><div className="nb" style={{display:"flex",flexDirection:"column",gap:".5em"}}>
<div className="bub bl">Do you build custom CRMs?</div><div className="bub br">Yes. A few quick questions first?</div><div className="tag on" style={{marginTop:"auto",width:"fit-content"}}>✓ Lead qualified · sent to CRM</div></div></div>

<div className="nd" style={{left:"74.54%",top:"35.94%",width:"21.6%",height:"28.13%"}}><div className="nh"><span className="mo">CRM</span><span className="mo">04</span></div><div className="nb" style={{display:"flex",flexDirection:"column",gap:".55em",justifyContent:"center"}}>
<div style={{display:"flex",alignItems:"center",gap:".6em"}}><div style={{width:"1.7em",height:"1.7em",borderRadius:"50%",background:"#2a2a34"}}></div><div style={{flex:"1"}}><div className="sk" style={{width:"60%"}}></div><div className="sk" style={{width:"38%",marginTop:".4em",opacity:".6"}}></div></div><span className="tag">New</span></div>
<div style={{display:"flex",alignItems:"center",gap:".6em"}}><div style={{width:"1.7em",height:"1.7em",borderRadius:"50%",background:"#3d3552"}}></div><div style={{flex:"1"}}><div className="sk" style={{width:"52%"}}></div><div className="sk" style={{width:"44%",marginTop:".4em",opacity:".6"}}></div></div><span className="tag on">Qualified</span></div>
<div style={{display:"flex",alignItems:"center",gap:".6em"}}><div style={{width:"1.7em",height:"1.7em",borderRadius:"50%",background:"#2a2a34"}}></div><div style={{flex:"1"}}><div className="sk" style={{width:"66%"}}></div><div className="sk" style={{width:"30%",marginTop:".4em",opacity:".6"}}></div></div><span className="tag">Proposal</span></div></div></div>

<div className="nd" style={{left:"74.54%",top:"68.75%",width:"21.6%",height:"28.13%"}}><div className="nh"><span className="mo">Sales Pipeline</span><span className="mo">05</span></div><div className="nb">
<div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:".6em",height:"100%"}}><div><div className="sk" style={{width:"60%"}}></div><div style={{height:"1.8em",borderRadius:".4em",background:"#1c1c24",marginTop:".6em"}}></div><div style={{height:"1.8em",borderRadius:".4em",background:"#1c1c24",marginTop:".4em"}}></div></div>
<div><div className="sk" style={{width:"70%"}}></div><div style={{height:"1.8em",borderRadius:".4em",background:"#1c1c24",marginTop:".6em"}}></div><div style={{height:"1.8em",borderRadius:".4em",background:"rgba(188,165,245,.16)",border:"1px solid rgba(188,165,245,.5)",marginTop:".4em"}}></div></div>
<div><div className="sk sl" style={{width:"50%"}}></div><div style={{height:"1.8em",borderRadius:".4em",background:"rgba(188,165,245,.16)",border:"1px solid rgba(188,165,245,.5)",marginTop:".6em"}}></div></div></div></div></div>
</div>
</div>
</section>
    </>
  );
}
