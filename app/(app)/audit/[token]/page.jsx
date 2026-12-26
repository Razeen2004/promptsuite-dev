import { notFound } from 'next/navigation';
import { one } from '@/lib/db';
import { verifyAuditToken, interestPage } from '@/lib/mail/unsub';
import { PROJECTS } from '@/lib/projects';
import s from './report.module.css';

export const metadata = { title: { absolute: 'Website audit · PromptSuite' }, referrer: 'no-referrer' };
export const dynamic = 'force-dynamic';

const findings = {
  no_website: ['Online presence', 'Give customers a home base', 'We couldn’t identify a standalone website in the business listing. A directory entry can leave visitors guessing about your services.', 'Start with a single page covering services, service area, opening hours and a clear way to request a quote. Link it from your business listings.'],
  no_ssl: ['HTTPS', 'Secure the first visit', 'The website address we reviewed used HTTP. Visitors may see a browser warning before they reach your contact form.', 'Check that the certificate covers the domain and its www address. Redirect HTTP traffic to HTTPS and test the contact form again.'],
  not_responsive: ['Mobile experience', 'Make the next step easy on a phone', 'The mobile layout check flagged a potential sizing issue. Small text or horizontal scrolling can make it difficult to get in touch.', 'Set the mobile viewport, stack wide sections and test the main action at 360 pixels wide. Make phone numbers tappable.'],
  seo: ['Search visibility', 'Show customers what you do and where', 'The review flagged search or measurement basics. A good starting point is how your home page appears in search results.', 'Use a specific page title and a clear heading. Describe the service and location in the page summary, then check which pages are indexed.'],
  old_design: ['Site maintenance', 'Check the path from visit to enquiry', 'The review flagged older page elements or asset issues. These are worth checking before a full redesign.', 'Open your most visited pages on a phone. Repair broken links, resize large images and test the contact form from start to finish.'],
  general: ['Customer journey', 'Try the site as a first-time visitor', 'No specific technical fault was recorded. This is a suggested usability check.', 'Ask someone unfamiliar with the business to find a service and request a quote on their phone. Note where they hesitate and simplify that step.'],
};

function hostname(value) {
  if (!value || value.includes('@')) return '';
  try { return new URL(value.includes('://') ? value : 'https://' + value).hostname; }
  catch { return ''; }
}

export default async function Audit({ params }) {
  const { token } = await params;
  const sample = token === 'sample';
  const id = sample ? null : verifyAuditToken(token);
  if (!sample && !id) notFound();
  const lead = sample
    ? { name: 'Sample Machine Works', domain: 'machineworks.example', issues: ['not_responsive', 'seo', 'old_design'] }
    : await one('select name, domain, website, issues from leads where id = $1', [id]);
  if (!lead) notFound();
  const name = lead.name.includes('@') ? 'Your business' : lead.name;
  const domain = hostname(lead.domain || lead.website);
  const topics = Object.keys(findings).filter(k => lead.issues.includes(k));
  if (!topics.length) topics.push('general');
  const work = PROJECTS.find(p => p.slug === (topics.includes('seo') ? 'bricksseo' : 'stitchops'));
  const book = process.env.BOOK_URL;
  const action = sample ? '/contact' : book || interestPage(id);
  const label = sample ? 'Discuss a project' : book ? 'Book a call' : 'Request a free outline';
  return (
    <main className={s.report}>
      <header><a href="/" className="sf">PromptSuite</a><span className="mo">{sample ? 'Sample report' : 'Website audit'}</span></header>
      <section className={s.hero}>
        <div className="mo">{domain || 'Online presence'} &nbsp; / &nbsp; Website review</div>
        <h1 className="sf">A closer look at<br/><em>{name}</em></h1>
        <p>Here’s where we’d start. This snapshot reflects our earlier review and may miss recent changes.</p>
        <a className={s.cta} href="#review">Explore the review ↓</a>
      </section>
      <section id="review" aria-label="Recommendations">
        {topics.map((key, index) => {
          const [topic, title, detail, step] = findings[key];
          return <article key={key}>
            <div className="mo">0{index + 1} &nbsp; / &nbsp; {topic}</div>
            <div><h2 className="sf">{title}</h2><p>{detail}</p>
              <div className={s.step}><span className="mo">Recommended next step</span><p>{step}</p></div>
            </div>
          </article>;
        })}
      </section>
      <section className={s.example}>
        <div><span className="mo">From our portfolio</span><h2 className="sf">{work.title}</h2><p>{work.built}</p>
          <a href="/#work">Explore our work ↗</a>
        </div>
        <img src={work.desktop} loading="lazy" alt={work.title + ' website by PromptSuite'} />
      </section>
      <footer><h2 className="sf">Where should <em>{name}</em> start?</h2>
        <p>Tell us what matters most to your business. We’ll help you decide what to tackle first.</p>
        <a className={s.cta} href={action}>{label} →</a>
      </footer>
    </main>
  );
}
