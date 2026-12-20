import Image from 'next/image';
import { BLUR } from '@/lib/blurs';
import { PROJECTS } from '@/lib/projects';

function Arrow() {
  return <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5" /></svg>;
}

export default function Work() {
  return (
    <section id="work" className="sec">
      <div className="w sp" style={{ '--pt': '140px', '--pb': '150px' }}>
        <div className="g" style={{ alignItems: 'end' }}>
          <h2 className="sf h2 rv" style={{ gridColumn: '1/span 7' }}>Built with <em>purpose.</em></h2>
          <p className="rv" style={{ gridColumn: '9/span 4', margin: 0, color: '#96949F', fontSize: 16, maxWidth: 380 }}>
            A selection of websites and software we’ve built for real businesses.
          </p>
        </div>
        <div className="pj-list">
          {PROJECTS.map((p, i) => (
            <article key={p.slug} className={`pj rv${i % 2 ? ' flip' : ''}`}>
              <div className="pj-fig" style={{ background: `radial-gradient(60% 70% at ${p.glow},rgba(188,165,245,.12),transparent 70%),#0f0f13` }}>
                <div className="pj-mac">
                  <div className="pj-lid">
                    <div className="pj-screen">
                      <div className="pj-mb" aria-hidden="true"><span><b>Safari</b></span><span className="pj-nt" /><em>{p.host}</em></div>
                      <Image src={p.desktop} alt={`${p.title} ${p.crm ? 'admin dashboard' : 'website homepage'}`} width={p.w || 1440} height={p.h || 900} sizes="(max-width:900px) 92vw, 52vw" className="pj-img" placeholder="blur" blurDataURL={BLUR[p.desktop]} />
                    </div>
                  </div>
                  <div className="pj-base" />
                </div>
                {p.mobile && (
                  <div className="pj-phone">
                    <i className="pj-bt" /><i className="pj-pw" />
                    <div className="pj-scr">
                      <div className="pj-sb" aria-hidden="true">
                        <b className="pj-tm">9:41</b>
                        <span className="pj-isl" />
                        <span className="pj-ic">
                          <svg viewBox="0 0 18 11" className="pj-sg"><rect x="0" y="7" width="3" height="4" rx=".8"/><rect x="5" y="5" width="3" height="6" rx=".8"/><rect x="10" y="2.5" width="3" height="8.5" rx=".8"/><rect x="15" y="0" width="3" height="11" rx=".8"/></svg>
                          <svg viewBox="0 0 16 11" className="pj-wf"><path d="M8 10.2a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6zM3.6 6.2a6.2 6.2 0 0 1 8.8 0l-1.1 1.1a4.6 4.6 0 0 0-6.6 0zM.9 3.4a10 10 0 0 1 14.2 0l-1.1 1.1a8.4 8.4 0 0 0-12 0z"/></svg>
                          <svg viewBox="0 0 27 12" className="pj-bat"><rect x=".5" y=".5" width="22" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="19" height="8" rx="2" fill="currentColor"/><path d="M24.2 4v4c.9-.3 1.5-1.1 1.5-2s-.6-1.7-1.5-2z" fill="currentColor" opacity=".5"/></svg>
                        </span>
                      </div>
                      <Image src={p.mobile} alt={`${p.title} on mobile`} width={780} height={1688} sizes="160px" placeholder="blur" blurDataURL={BLUR[p.mobile]} />
                    </div>
                  </div>
                )}
              </div>
              <div className="cs pj-txt">
                <div className="mo" style={{ color: '#CDBBF8' }}>0{i + 1} · {p.kind}</div>
                <h3 className="sf" style={{ fontSize: 'clamp(34px,3.4vw,48px)', margin: '14px 0 26px', lineHeight: 1.02, fontWeight: 400 }}>{p.title}</h3>
                <dl>
                  <dt>Business challenge</dt><dd>{p.challenge}</dd>
                  <dt>What we built</dt><dd>{p.built}</dd>
                  <dt>Solution</dt><dd style={{ marginBottom: 0 }}>{p.solution}</dd>
                </dl>
                {p.url
                  ? <a className="bs pj-link" href={p.url} target="_blank" rel="noopener noreferrer">Visit live site <Arrow /></a>
                  : <span className="mo pj-note">{p.note}</span>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
