'use client';
import Link from 'next/link';
import { useState } from 'react';

const QA = [
  ['What kind of businesses do you work with?', 'Mostly growing small and mid-sized businesses that rely on their website and enquiries to find customers: service companies, clinics, agencies, suppliers and online shops. If you have customers to look after and a process you want to run better, we can probably help.'],
  ['Can you improve our existing website and systems?', 'Yes. We start by looking at what you already have, keep what works, and rebuild or connect what doesn’t. You don’t need to start from zero.'],
  ['How can AI agents help my business?', 'They answer common questions, qualify enquiries and book calls at any hour, then pass the details to your team and your CRM. Your people spend their time on the conversations that matter, not on repetitive replies.'],
  ['Do you build custom CRM systems?', 'Yes. We build CRMs around how your team actually sells and serves customers, and connect them to your website, forms, inbox, marketing and automation tools.'],
  ['Can we hire you for an individual service?', 'Absolutely. Many clients begin with a single project, such as a website or an automation, and add more later. Everything we build is designed to connect when you’re ready.'],
  ['Do you offer ongoing support?', 'Yes. After launch we monitor, maintain and improve what we’ve built, and we plan upgrades with you as the business grows.'],
];

export default function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="sec">
      <div className="w sp" style={{ '--pt': '140px', '--pb': '140px' }}>
        <div className="g">
          <div style={{ gridColumn: '1/span 4' }}>
            <h2 className="sf h2 rv" style={{ fontSize: 'clamp(38px,4.4vw,62px)' }}>Questions, <em>answered.</em></h2>
            <p style={{ margin: '24px 0 0', color: '#96949F', fontSize: 16, maxWidth: 300 }}>
              Something else on your mind?<br />
              <Link href="/contact" style={{ color: '#CDBBF8', borderBottom: '1px solid rgba(205,187,248,.4)' }}>Talk to us.</Link>
            </p>
          </div>
          <div style={{ gridColumn: '6/span 7', borderBottom: '1px solid #24242D' }}>
            {QA.map(([q, a], i) => {
              const isOpen = open === i;
              return (
                <div key={q} style={{ borderTop: '1px solid #24242D' }}>
                  <button type="button" className="fqb" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
                    <span className="sf" style={{ fontSize: 'clamp(22px,2.2vw,30px)', lineHeight: 1.15 }}>{q}</span>
                    <span className="fi" style={{ transform: `rotate(${isOpen ? 45 : 0}deg)` }}>
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M7 1v12M1 7h12" /></svg>
                    </span>
                  </button>
                  <div id={`faq-${i}`} role="region" style={{ display: 'grid', gridTemplateRows: isOpen ? '1fr' : '0fr', transition: 'grid-template-rows .5s cubic-bezier(.2,.7,.2,1)' }}>
                    <div style={{ overflow: 'hidden' }}>
                      <p className="faq-a" style={{ margin: 0, padding: '0 56px 30px 0', color: '#96949F', fontSize: 16.5, maxWidth: 600 }}>{a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
