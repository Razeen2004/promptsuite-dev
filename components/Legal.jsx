import Link from 'next/link';
import { EMAIL, UPDATED } from '@/lib/content';

export default function Legal({ eyebrow, title, intro, sections }) {
  return (
    <section className="sec" style={{ borderTop: 0, background: 'radial-gradient(55% 40% at 82% 0%,rgba(188,165,245,.11),transparent 70%)' }}>
      <div className="w sp" style={{ '--pt': '96px', '--pb': '130px' }}>
        <div className="mo" style={{ color: '#CDBBF8', marginBottom: 20 }}>{eyebrow}</div>
        <h1 className="sf" style={{ margin: 0, fontSize: 'clamp(46px,6.4vw,92px)', lineHeight: 0.98 }}>{title}</h1>
        <p className="mo" style={{ margin: '28px 0 0', color: '#96949F' }}>Last updated · {UPDATED}</p>
        <div className="lg-grid">
          <nav className="lg-toc" aria-label="On this page">
            <div className="mo" style={{ color: '#96949F', marginBottom: 14 }}>On this page</div>
            {sections.map((s, i) => (<a key={s.id} className="nl" href={`#${s.id}`}><span className="mo">{String(i + 1).padStart(2, '0')}</span>{s.title}</a>))}
          </nav>
          <div className="lg-body">
            <p className="lg-intro">{intro}</p>
            {sections.map((s, i) => (
              <section key={s.id} id={s.id}>
                <h2 className="sf"><span className="mo">{String(i + 1).padStart(2, '0')}</span>{s.title}</h2>
                {s.body.map((b, k) => Array.isArray(b)
                  ? <ul key={k}>{b.map((li) => <li key={li}>{li}</li>)}</ul>
                  : <p key={k}>{b}</p>)}
              </section>
            ))}
            <p className="lg-foot">Questions about this page? Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or use our <Link href="/contact">contact page</Link>.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
