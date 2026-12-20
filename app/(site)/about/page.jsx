import Link from 'next/link';
import OrbitArt from '@/components/OrbitArt';
import Process from '@/components/Process';
import CtaBand from '@/components/CtaBand';
import { PRINCIPLES } from '@/lib/content';

export const metadata = { title: 'About — PromptSuite', description: 'PromptSuite builds connected digital systems: websites, marketing, AI agents and custom CRM, working as one.' };

const PILLARS = ['Website', 'Marketing', 'AI Agent', 'CRM', 'Sales Pipeline'];

export default function AboutPage() {
  return (
    <>
      <section className="sec" style={{ borderTop: 0, background: 'radial-gradient(55% 40% at 82% 0%,rgba(188,165,245,.11),transparent 70%)' }}>
        <div className="w sp" style={{ '--pt': '104px', '--pb': '110px' }}>
          <div className="mo" style={{ color: '#CDBBF8', marginBottom: 20 }}>About</div>
          <h1 className="sf" style={{ margin: 0, fontSize: 'clamp(46px,7.2vw,104px)', lineHeight: 0.98 }}>
            <span className="mk"><span className="up">Technology and marketing,</span></span>
            <span className="mk"><em className="up" style={{ animationDelay: '.14s' }}>working as one.</em></span>
          </h1>
          <div className="ab-hero">
            <p className="hero-p" style={{ margin: 0, fontSize: 19, lineHeight: 1.55, color: '#96949F', maxWidth: 520 }}>
              PromptSuite builds connected digital systems for modern businesses: websites, marketing, AI agents and custom CRM, designed to work together and grow with you.
            </p>
            <div className="ab-art ab-art-lg" aria-hidden="true"><OrbitArt /></div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="w sp" style={{ '--pt': '120px', '--pb': '120px' }}>
          <p className="sf rv" style={{ margin: 0, fontSize: 'clamp(30px,4.2vw,60px)', lineHeight: 1.1, maxWidth: 1040, color: '#8A8894' }}>
            Most businesses end up with a website in one place, leads in another and marketing running separately.
            <span style={{ color: '#F2F0F5' }}> We connect them <em style={{ color: '#BCA5F5' }}>into one system.</em></span>
          </p>
          <div className="rv ab-pills">{PILLARS.map((p) => <span key={p} className="tag on">{p}</span>)}</div>
        </div>
      </section>

      <section className="sec">
        <div className="w sp" style={{ '--pt': '120px', '--pb': '130px' }}>
          <h2 className="sf h2 rv" style={{ maxWidth: 900 }}>How we <em>think.</em></h2>
          <div className="ab-cards">
            {PRINCIPLES.map(([t, d], i) => (
              <article key={t} className="cd rv ab-card">
                <div className="mo" style={{ color: '#BCA5F5' }}>0{i + 1}</div>
                <h3 className="sf" style={{ margin: '18px 0 12px', fontSize: 'clamp(28px,2.6vw,36px)', lineHeight: 1.05, fontWeight: 400 }}>{t}</h3>
                <p style={{ margin: 0, color: '#96949F', fontSize: 16 }}>{d}</p>
              </article>
            ))}
            <article className="cd rv ab-card ab-card-cta">
              <h3 className="sf" style={{ margin: 0, fontSize: 'clamp(28px,2.6vw,36px)', lineHeight: 1.05, fontWeight: 400 }}>Have a project in mind?</h3>
              <Link className="bt bp" href="/contact" style={{ marginTop: 28 }}>Start a Project<i><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg></i></Link>
            </article>
          </div>
        </div>
      </section>

      <Process />
      <CtaBand />
    </>
  );
}
