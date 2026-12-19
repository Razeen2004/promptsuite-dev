import ContactForm from '@/components/ContactForm';

export const metadata = {
  title: 'Contact — PromptSuite',
  description: 'Tell us where your business is today and where you want it to go. Book a discovery call with PromptSuite.',
};

export default function ContactPage() {
  return (
    <section className="sec" style={{ borderTop: 0, background: 'radial-gradient(55% 40% at 82% 0%,rgba(188,165,245,.11),transparent 70%)' }}>
      <div className="w sp" style={{ '--pt': '104px', '--pb': '130px' }}>
        <div className="mo" style={{ color: '#CDBBF8', marginBottom: 20 }}>Contact</div>
        <h1 className="sf" style={{ margin: 0, fontSize: 'clamp(46px,7.2vw,104px)', lineHeight: 0.98 }}>
          <span className="mk"><span className="up">Let’s build</span></span>
          <span className="mk"><em className="up" style={{ animationDelay: '.14s' }}>what’s next.</em></span>
        </h1>
        <p className="hero-p" style={{ margin: '36px 0 0', fontSize: 19, lineHeight: 1.55, color: '#96949F', maxWidth: 520 }}>
          Tell us where your business is today and where you want it to go. We’ll reply with next steps.
        </p>
        <div className="ct-grid tight" style={{ marginTop: 80 }}>
          <aside className="ct-info rv">
            <dl style={{ margin: 0 }}>
              <dt>Email</dt><dd><a href="mailto:support@promptsuite.dev">support@promptsuite.dev</a></dd>
              <dt>Location</dt><dd>United States</dd>
              <dt>What happens next</dt>
              <dd style={{ marginBottom: 0 }}>
                <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 16 }}>
                  {[['01', 'We review your message and reply within two business days.'], ['02', 'A short discovery call to understand your goals.'], ['03', 'A clear plan and proposal, shaped around your business.']].map(([n, t]) => (
                    <li key={n} style={{ display: 'grid', gridTemplateColumns: '36px 1fr', gap: 8 }}><span className="mo" style={{ color: '#BCA5F5', paddingTop: 5 }}>{n}</span><span>{t}</span></li>
                  ))}
                </ol>
              </dd>
            </dl>
          </aside>
          <div className="rv ct-form"><ContactForm /></div>
        </div>
      </div>
    </section>
  );
}
