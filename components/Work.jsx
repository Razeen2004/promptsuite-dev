import Image from 'next/image';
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
                <div className="bw pj-win">
                  <div className="tb"><i /><i /><i /><span className="mo pj-url">{p.host}</span></div>
                  <Image src={p.desktop} alt={`${p.title} ${p.crm ? 'admin dashboard' : 'website homepage'}`} width={p.w || 1440} height={p.h || 900} sizes="(max-width:900px) 92vw, 52vw" className="pj-img" />
                </div>
                {p.mobile && (
                  <div className="pj-phone"><i className="pj-bt" /><i className="pj-pw" /><Image src={p.mobile} alt={`${p.title} on mobile`} width={780} height={1688} sizes="160px" /></div>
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
