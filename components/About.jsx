import Link from 'next/link';
import OrbitArt from './OrbitArt';
import { PRINCIPLES } from '@/lib/content';

export default function About() {
  return (
    <section id="about" className="sec">
      <div className="w sp" style={{ '--pt': '140px', '--pb': '140px' }}>
        <div className="ab-grid">
          <div className="ab-left rv">
            <div className="mo" style={{ color: '#CDBBF8', marginBottom: 22 }}>About PromptSuite</div>
            <h2 className="sf" style={{ margin: 0, fontSize: 'clamp(38px,4.4vw,64px)', lineHeight: 1.03 }}>
              Built around your business. <em>Not around a template.</em>
            </h2>
            <p style={{ margin: '28px 0 0', color: '#96949F', maxWidth: 440 }}>
              We design the strategy, the website, the marketing, the AI and the CRM as one connected system, then stay to keep it working.
            </p>
            <div className="ab-art" aria-hidden="true"><OrbitArt /></div>
            <Link className="bt bp" href="/about" style={{ marginTop: 36 }}>
              More about us
              <i><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg></i>
            </Link>
          </div>
          <ol className="ab-list">
            {PRINCIPLES.map(([t, d], i) => (
              <li key={t} className="rv ab-row">
                <span className="mo">0{i + 1}</span>
                <div><h3>{t}</h3><p>{d}</p></div>
                <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
