// Builds portfolio-pdf/index.html from lib/projects.js (run: node portfolio-pdf/build.mjs, then node portfolio-pdf/render.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'portfolio-pdf');
const { PROJECTS } = await import(pathToFileURL(path.join(root, 'lib/projects.js')).href);

// ---- images -> JPEG (Chrome embeds JPEG as-is, which keeps the PDF small) -------------------------
fs.mkdirSync(path.join(out, 'img'), { recursive: true });
const jpg = async (src, size) => {
  const name = path.basename(src).replace(/\.webp$/, '.jpg');
  await sharp(path.join(root, 'public', src)).resize({ width: size, withoutEnlargement: true }).jpeg({ quality: 76, mozjpeg: true, chromaSubsampling: '4:2:0' }).toFile(path.join(out, 'img', name));
  return `img/${name}`;
};
for (const p of PROJECTS) {
  p.d = await jpg(p.desktop, 1700);
  p.m = p.mobile ? await jpg(p.mobile, 520) : null;
}

// ---- extra per-project copy (taken from each project's own description) ---------------------------
const EXTRA = {
  stitchops: { tags: ['Brand-led website', 'Three service pages', 'Free-quote flow'], cat: 'Website · Service business' },
  'stitchops-crm': { tags: ['Admin dashboard', 'Quote-request inbox', 'Media library & roles'], cat: 'Custom CRM · Content & operations' },
  bricksseo: { tags: ['Product website', 'Live panel demo', 'Pricing, docs & blog'], cat: 'Website · WordPress plugin' },
  'elegants-crm': { tags: ['Orders & invoicing', 'Customers & employees', 'Reports dashboard'], cat: 'Custom CRM · Operations' },
  russ: { tags: ['Agency website', 'Project showcase', 'Call booking'], cat: 'Website · Agency' },
  scanr: { tags: ['Trading dashboard', 'Interactive 3D progress car', 'Scanner & backtest'], cat: 'Dashboard · Fintech' },
  a4c: { tags: ['Accounting-firm website', 'Quote requests', 'Blog & call booking'], cat: 'Website · Professional services' },
  vexora: { tags: ['Studio website', 'Motion-reel showcase', 'Project enquiry flow'], cat: 'Website · Design studio' },
};

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad = (n) => String(n).padStart(2, '0');
const N = PROJECTS.length;
const TOTAL = 5 + N + 1;
const EMAIL = 'support@promptsuite.dev';

// device frames: reuse the exact CSS from the website so the PDF matches it
const css = fs.readFileSync(path.join(root, 'app/responsive.css'), 'utf8').split('\n');
const start = css.findIndex((l) => l.startsWith('.pj-mac{'));
const end = css.findIndex((l) => l.startsWith('.pj-pw{'));
const FRAME_CSS = css.slice(start, end + 1).join('\n');

const logo = (s = 34) => `<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true" style="overflow:visible"><circle cx="32" cy="32" r="26" fill="none" stroke="#4a4a5a" stroke-width=".8"/><path d="M15.3 12.1 A26 26 0 0 1 51.9 15.3" fill="none" stroke="url(#trA)" stroke-width="6" stroke-linecap="round"/><path d="M48.7 51.9 A26 26 0 0 1 12.1 48.7" fill="none" stroke="url(#trB)" stroke-width="6" stroke-linecap="round"/><circle cx="51.9" cy="15.3" r="6.5" fill="url(#og)"/><circle cx="12.1" cy="48.7" r="6.5" fill="url(#og)"/><circle cx="32" cy="32" r="3.2" fill="#E9E0FF"/></svg>`;

const orbit = (cls = '') => `<svg class="${cls}" viewBox="-6 -6 76 76" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="#4a4a5a" stroke-width=".25"/><circle cx="32" cy="32" r="18" fill="none" stroke="#2f2f3a" stroke-width=".2"/><circle cx="32" cy="32" r="34" fill="none" stroke="#24242D" stroke-width=".15"/><path d="M15.3 12.1 A26 26 0 0 1 51.9 15.3" fill="none" stroke="url(#trA)" stroke-width="2.6" stroke-linecap="round"/><path d="M48.7 51.9 A26 26 0 0 1 12.1 48.7" fill="none" stroke="url(#trB)" stroke-width="2.6" stroke-linecap="round"/><circle cx="51.9" cy="15.3" r="3" fill="url(#og)"/><circle cx="12.1" cy="48.7" r="3" fill="url(#og)"/><circle cx="32" cy="32" r="1.4" fill="#E9E0FF"/></svg>`;

const head = (n, label) => `<header class="hd"><div class="brand">${logo(30)}<b>PromptSuite</b></div><div class="mo">${esc(label)}</div></header>
<footer class="ft"><span class="mo">promptsuite · ${EMAIL}</span><span class="mo">${pad(n)} / ${pad(TOTAL)}</span></footer>`;

const mock = (p, wrap = 1000) => `<div class="stage" style="width:${wrap}px"><div class="pj-mac"><div class="pj-lid"><div class="pj-screen">
<div class="pj-mb"><span><b>Safari</b></span><span class="pj-nt"></span><em>${esc(p.host)}</em></div>
<img class="pj-img" src="${p.d}" alt=""></div></div><div class="pj-base"></div></div>
${p.m ? `<div class="pj-phone"><i class="pj-bt"></i><i class="pj-pw"></i><div class="pj-scr"><div class="pj-sb"><span class="pj-tm">9:41</span><span class="pj-isl"></span><span class="pj-ic"><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="5" y="5.5" width="3" height="6.5" rx=".8"/><rect x="10" y="3" width="3" height="9" rx=".8"/><rect x="15" y="0" width="3" height="12" rx=".8"/></svg><svg viewBox="0 0 17 12"><path d="M8.5 2.4c2.3 0 4.4.9 6 2.4l1.1-1.2C13.7 1.8 11.2.7 8.5.7S3.3 1.8 1.4 3.6l1.1 1.2c1.6-1.5 3.7-2.4 6-2.4zm0 3.4c1.4 0 2.6.5 3.6 1.4l1.1-1.2A7.4 7.4 0 0 0 8.5 4.1c-1.9 0-3.7.7-4.7 1.9l1.1 1.2c1-.9 2.2-1.4 3.6-1.4zm0 3.3c.6 0 1.2.2 1.6.6L8.5 11.4 6.9 9.7c.4-.4 1-.6 1.6-.6z"/></svg><svg class="pj-bat" viewBox="0 0 27 12"><rect x=".5" y=".5" width="22" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="19" height="8" rx="2"/><path d="M24 4v4c.8-.3 1.5-1.1 1.5-2S24.800 4.300 24 4z" opacity=".5"/></svg></span></div><img src="${p.m}" alt=""></div></div>` : ''}</div>`;

const pages = [];

// 1. Cover -------------------------------------------------------------------------------------------
pages.push(`<section class="page cover" id="cover">
<header class="hd"><div class="brand">${logo(34)}<b>PromptSuite</b></div><div class="mo">Portfolio · 2026</div></header>
<div class="cv-art">${orbit()}</div>
<div class="cv-main">
<div class="mo lil">Selected work</div>
<h1 class="sf">Websites, dashboards<br>and systems that <em>work together.</em></h1>
<p class="lead">A look at what we have built: brand-led websites, custom CRMs and live dashboards, each shaped around how the business actually runs.</p>
</div>
<footer class="ft"><span class="mo">promptsuite · ${EMAIL}</span><span class="mo">01 / ${pad(TOTAL)}</span></footer></section>`);

// 2. The question: one version per email topic. All are built; merge.py puts one into each PDF -----------
const QUESTIONS = {
  general: {
    q: 'How many customers chose someone else <em>before they ever spoke to you?</em>',
    sub: 'They looked you up, judged what they saw in a few seconds and moved on. You never heard about it.',
    today: ['People find you, hesitate and keep looking', 'New work depends on referrals and luck', 'Follow-ups slip on busy days'],
    then: ['A website that earns trust at first look', 'Enquiries answered, even after hours', 'Every lead followed until it is a yes or a no'],
  },
  no_website: {
    q: 'When a customer searches for you tonight, <em>what will they find?</em>',
    sub: 'If the answer is nothing, they will not wait. They will call the business they can see.',
    today: ['You are invisible to anyone who does not already know you', 'Your best work has nowhere to be seen', 'Competitors get the call by default'],
    then: ['A home online that is clearly yours', 'Your work, on show day and night', 'A simple way to ask you for a quote'],
  },
  no_ssl: {
    q: 'Would you walk into a shop with <em>“Not secure”</em> written on the door?',
    sub: 'That is what browsers tell your visitors, right before they decide whether to trust you.',
    today: ['A warning greets people before your name does', 'Careful buyers leave without saying why', 'Trust you earned offline is lost online'],
    then: ['The padlock visitors expect to see', 'Contact forms people feel safe using', 'A first impression that matches your reputation'],
  },
  not_responsive: {
    q: 'When did you last try to use your own website <em>on your phone?</em>',
    sub: 'Your customers have. If they had to pinch, zoom and squint, many of them left.',
    today: ['Tiny text and buttons that are hard to tap', 'Your phone number is a hunt, not a tap', 'People give up halfway'],
    then: ['A site that fits every screen', 'One tap to call or message you', 'Easy to read, easy to choose'],
  },
  seo: {
    q: 'If your next big customer searched Google today, <em>would they find you or your competitor?</em>',
    sub: 'Being good at the work is not enough if the people who need it cannot find you.',
    today: ['Search engines struggle to understand your pages', 'People who need you find someone else', 'Growth waits on word of mouth'],
    then: ['Pages that say clearly what you do and where', 'The search basics done properly', 'A steady way for new people to discover you'],
  },
  old_design: {
    q: 'Does your website look <em>as good as the work you actually do?</em>',
    sub: 'People judge the business by the screen before they ever meet the people behind it.',
    today: ['A dated look makes a strong business seem small', 'Slow pages and broken details cost confidence', 'You explain what the site should have shown'],
    then: ['A design that shows your real quality', 'Fast, clean pages with nothing broken', 'Visitors arrive already convinced you are serious'],
  },
};
const list = (items) => `<ul>${items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
for (const [topic, x] of Object.entries(QUESTIONS)) {
  pages.push(`<section class="page ask" id="q-${topic}">${head(2, 'A question for you')}
<div class="body"><h2 class="sf">${x.q}</h2><p class="lead">${esc(x.sub)}</p>
<div class="vs"><div><div class="mo">Today</div>${list(x.today)}</div><div class="with"><div class="mo">With PromptSuite</div>${list(x.then)}</div></div></div></section>`);
}

// 3. What we do --------------------------------------------------------------------------------------
const SERVICES = [
  ['Website Development', 'High-performing websites built around your brand, customers and business goals.'],
  ['AI Agents & Automation', 'Intelligent agents that handle inquiries, qualify leads and automate repetitive workflows.'],
  ['Social Media Marketing', 'Content and campaigns designed to reach the right people and create meaningful demand.'],
  ['End-to-End Lead Optimization', 'From the first impression to the final conversion, improve every stage of the customer journey.'],
  ['Custom CRM Systems', 'Centralize customers, conversations, opportunities and operations in software built around your business.'],
];
pages.push(`<section class="page" id="services">${head(3, 'What we do')}
<div class="body two">
<div><div class="mo lil">Services</div><h2 class="sf big">Everything your business needs. <em>Connected by design.</em></h2>
<p class="lead" style="max-width:640px;margin-top:36px">One team for the website, the marketing, the AI and the CRM, so they share the same data and the same goal instead of working as separate vendors.</p></div>
<ol class="list">${SERVICES.map(([t, d], i) => `<li><span class="mo">${pad(i + 1)}</span><div><h3 class="sf">${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join('')}</ol>
</div></section>`);

// 4. How we work -------------------------------------------------------------------------------------
const STEPS = [['Discover', 'We understand your business, challenges and opportunities.'], ['Strategize', 'We map the right technology, marketing and growth systems.'], ['Build', 'We design, develop and connect your digital infrastructure.'], ['Optimize', 'We measure performance, refine workflows and improve the customer journey.']];
const PRINC = ['Strategy before execution', 'Custom-built solutions', 'Technology and marketing working together', 'Scalable business infrastructure', 'Long-term support and optimization'];
pages.push(`<section class="page" id="process">${head(4, 'How we work')}
<div class="body">
<div class="mo lil">Process</div><h2 class="sf big" style="max-width:1100px">From idea to <em>impact.</em></h2>
<div class="steps">${STEPS.map(([t, d], i) => `<div class="step"><div class="sf num">${pad(i + 1)}</div><h3 class="sf">${t}</h3><p>${esc(d)}</p></div>`).join('')}</div>
<div class="princ"><div class="mo">What we hold to</div><div class="pr">${PRINC.map((t) => `<span class="tg">${esc(t)}</span>`).join('')}</div></div>
</div></section>`);

// 5. Contents ----------------------------------------------------------------------------------------
pages.push(`<section class="page" id="contents">${head(5, 'Selected work')}
<div class="body"><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:40px"><div><div class="mo lil">Contents</div><h2 class="sf big">${N} projects, <em>one standard.</em></h2></div>
<p class="lead" style="max-width:520px;margin:0">${PROJECTS.filter((p) => p.url).length} live websites and ${PROJECTS.filter((p) => !p.url).length} private apps. Click a project to jump to it.</p></div>
<div class="toc">${PROJECTS.map((p, i) => `<a href="#p-${p.slug}" class="tc"><div class="th" style="background-image:url(${p.d})"></div><div class="tx"><span class="mo">${pad(i + 1)} · ${esc(p.kind)}</span><b class="sf">${esc(p.label)}</b><span class="sub">${p.url ? 'Live · ' + esc(p.host) : 'Private · login required'}</span></div></a>`).join('')}</div>
</div></section>`);

// 6+. One page per project ---------------------------------------------------------------------------
PROJECTS.forEach((p, i) => {
  const x = EXTRA[p.slug];
  const n = 6 + i;
  const size = p.label.length <= 9 ? 120 : p.label.length <= 15 ? 100 : 80;
  const status = p.url ? `Live · <a href="${esc(p.url)}">${esc(p.host)}</a>` : esc(p.note || 'Private');
  pages.push(`<section class="page hero" id="p-${p.slug}">${head(n, `Project ${pad(i + 1)} / ${pad(N)}`)}
<div class="glow" style="background:radial-gradient(55% 70% at ${p.glow.split(' ')[0] === '30%' ? '76% 42%' : '70% 56%'},rgba(188,165,245,.18),transparent 70%)"></div>
<div class="hr-l"><div class="mo lil">Project ${pad(i + 1)} · ${esc(p.kind)}</div>
<h2 class="sf" style="font-size:${size}px">${esc(p.title)}</h2>
<dl><dt class="mo">The challenge</dt><dd>${esc(p.challenge)}</dd><dt class="mo">What we built</dt><dd>${esc(p.built)}</dd><dt class="mo">The result</dt><dd>${esc(p.solution)}</dd></dl></div>
<div class="hr-r">${mock(p, 1010)}</div>
<div class="bar"><div><span class="mo">Delivered</span><b>${x.tags.map(esc).join('  ·  ')}</b></div><div><span class="mo">Category</span><b>${esc(x.cat)}</b></div><div><span class="mo">Status</span><b>${status}</b></div></div>
</section>`);
});

// last. Closing --------------------------------------------------------------------------------------
pages.push(`<section class="page close" id="contact">
<header class="hd"><div class="brand">${logo(34)}<b>PromptSuite</b></div><div class="mo">Let’s talk</div></header>
<div class="cv-art" style="opacity:.8">${orbit()}</div>
<div class="cv-main"><div class="mo lil">Next step</div>
<h1 class="sf">Have a project in mind?<br><em>Let’s build it.</em></h1>
<p class="lead">Tell us where your business is today and where you want it to go. We’ll come back with a clear plan for the website, marketing, AI and CRM.</p>
<a class="cta big" href="mailto:${EMAIL}?subject=Free%20strategy%20call">Get a free strategy call <i>→</i></a>
<div class="ct"><div><span class="mo">Email</span><b>${EMAIL}</b></div><div><span class="mo">Website</span><b>promptsuite.dev</b></div><div><span class="mo">Services</span><b>Websites · AI agents · Marketing · CRM</b></div></div></div>
<footer class="ft"><span class="mo">promptsuite · ${EMAIL}</span><span class="mo">${pad(TOTAL)} / ${pad(TOTAL)}</span></footer></section>`);

if (pages.length !== TOTAL + Object.keys(QUESTIONS).length - 1) throw new Error(`page count ${pages.length} != ${TOTAL}`);

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>PromptSuite Portfolio</title>
<link rel="stylesheet" href="fonts/fonts.css">
<style>
@page{size:1920px 1080px;margin:0}
:root{--f-sans:Inter,system-ui,sans-serif;--lil:#BCA5F5}
*{box-sizing:border-box}html,body{margin:0;background:#09090B}
body{font:300 24px/1.5 Inter,system-ui,sans-serif;color:#F2F0F5;-webkit-font-smoothing:antialiased;-webkit-print-color-adjust:exact;print-color-adjust:exact}
a{color:inherit;text-decoration:none}
.sf{font-family:'Instrument Serif',Georgia,serif;font-weight:400;letter-spacing:-.012em}
.mo{font-family:ui-monospace,'Cascadia Mono',Consolas,monospace;font-size:15px;letter-spacing:.12em;text-transform:uppercase;color:#96949F}
.lil{color:#CDBBF8}em{color:var(--lil);font-style:italic}
.page{position:relative;width:1920px;height:1080px;overflow:hidden;break-after:page;page-break-after:always;background:#09090B}
.hd{position:absolute;left:96px;right:96px;top:56px;display:flex;justify-content:space-between;align-items:center;z-index:3}
.brand{display:flex;align-items:center;gap:14px;font-size:24px;font-weight:500;letter-spacing:-.01em}
.ft{position:absolute;left:96px;right:96px;bottom:44px;display:flex;justify-content:space-between;z-index:3}
.lead{margin:0;font-size:29px;line-height:1.5;color:#96949F;max-width:700px;font-weight:300}
.big{margin:20px 0 0;font-size:96px;line-height:1.02}
.tg{display:inline-flex;font:400 15px/1 ui-monospace,Consolas,monospace;letter-spacing:.1em;text-transform:uppercase;padding:11px 18px;border-radius:99px;border:1px solid #33333f;color:#b4b2bd;background:rgba(255,255,255,.02)}
.sub{color:#96949F;font-size:18px}

/* cover / closing */
.cv-art{position:absolute;right:-60px;top:50%;width:1060px;transform:translateY(-50%);z-index:1}
.cv-art svg{width:100%;height:auto;overflow:visible}
.cv-art::before{content:"";position:absolute;inset:-12%;background:radial-gradient(closest-side,rgba(188,165,245,.2),transparent);z-index:-1}
.cv-main{position:absolute;left:96px;top:240px;z-index:2;max-width:1100px}
.cover h1,.close h1{margin:26px 0 38px;font-size:128px;line-height:1.0}
.cta{display:inline-flex;align-items:center;gap:16px;height:66px;padding:0 34px;border-radius:99px;background:var(--lil);color:#09090B;font:500 22px/1 Inter,sans-serif}
.cta i{font-style:normal}.cta.big{height:84px;font-size:28px;padding:0 46px;margin-bottom:64px}
.ct{display:flex;gap:70px}.ct div{display:grid;gap:8px}.ct b{font:400 26px/1.2 Inter;color:#d6d4dc}

/* the question */
.ask .body{top:200px;display:flex;flex-direction:column;justify-content:center;bottom:150px}
.ask h2{margin:0;font-size:104px;line-height:1.06;max-width:1560px}
.ask .lead{margin-top:40px;max-width:1000px;font-size:32px}
.vs{display:grid;grid-template-columns:1fr 1fr;gap:120px;margin-top:90px;max-width:1560px}
.vs ul{list-style:none;margin:22px 0 0;padding:0;display:grid;gap:18px;font-size:27px;color:#8a8896}
.vs .with .mo{color:#CDBBF8}.vs .with ul{color:#F2F0F5}

/* content pages */
.body{position:absolute;left:96px;right:96px;top:150px;bottom:110px;z-index:2}
.body.two{display:grid;grid-template-columns:1fr 1.05fr;gap:110px;align-items:center}
.list{list-style:none;margin:0;padding:0}
.list li{display:grid;grid-template-columns:64px 1fr;gap:10px;padding:26px 0;border-top:1px solid #24242D}
.list li:last-child{border-bottom:1px solid #24242D}
.list h3{margin:0 0 6px;font-size:46px;line-height:1.05}.list p{margin:0;color:#96949F;font-size:22px;max-width:640px}
.list .mo{padding-top:14px}
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin-top:70px;border-top:1px solid #24242D}
.step{padding:34px 36px 0 0}
.num{font-size:150px;line-height:.9;color:#4a4858}
.step h3{margin:22px 0 12px;font-size:56px;line-height:1}.step p{margin:0;color:#96949F;font-size:24px;max-width:340px}
.princ{position:absolute;left:0;right:0;bottom:0;border-top:1px solid #24242D;padding-top:30px;display:flex;align-items:center;gap:36px}
.pr{display:flex;gap:12px;flex-wrap:wrap}
.toc{display:grid;grid-template-columns:repeat(4,1fr);gap:22px;margin-top:38px}
.tc{display:grid;gap:10px;border:1px solid #24242D;border-radius:16px;padding:12px;background:#101014}
.tc .th{aspect-ratio:16/8.6;border-radius:10px;background-size:cover;background-position:left top;border:1px solid #1d1d25}
.tc .tx{display:grid;gap:3px;padding:0 4px 4px}.tc b{font-size:32px;line-height:1.05;font-weight:400}.tc .sub{font-size:16px}.tc .mo{font-size:12px}

/* project hero */
.glow{position:absolute;inset:0;z-index:0}
.hr-l{position:absolute;left:96px;top:170px;width:700px;z-index:2}
.hr-l dl{margin:30px 0 0}.hr-l dt{margin-top:24px;color:#CDBBF8;font-size:14px}.hr-l dd{margin:8px 0 0;font-size:24px;line-height:1.42;color:#c9c7d1}
.hr-l h2{margin:18px 0 0;line-height:.95}
.hr-r{position:absolute;right:56px;top:150px;width:1010px;height:700px;display:grid;place-items:center;z-index:2}
.stage{position:relative}
.bar{position:absolute;left:96px;right:96px;bottom:104px;display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:50px;border-top:1px solid #2a2a34;padding-top:26px;z-index:3}
.bar div{display:grid;gap:10px}.bar b{font:500 24px/1.3 Inter;color:#e6e4ec}.bar a{color:#CDBBF8;text-decoration:underline;text-underline-offset:4px}

/* case study */
.dt-l{position:absolute;left:96px;top:160px;width:640px;z-index:2}
.dt-l h2{margin:18px 0 38px;font-size:92px;line-height:.98}
.dt-l dl{margin:0 0 44px}.dt-l dt{margin-top:28px;color:#CDBBF8}.dt-l dd{margin:10px 0 0;font-size:26px;line-height:1.45;color:#c9c7d1}
.dt-r{position:absolute;right:96px;top:150px;width:1010px;height:830px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1.5fr 1fr;gap:20px;z-index:2}
.dt-r.withm{grid-template-columns:1fr 1fr 250px}
.tile.big{grid-column:1/span 2;background-size:cover;background-position:left top}
.dt-r:not(.withm) .tile:not(.big){background-size:260% 260%}.dt-r.withm .tile:not(.big){background-size:260% 260%}
.tile{position:relative;border-radius:16px;border:1px solid #24242D;background-color:#101014;background-size:200% 200%;overflow:hidden}
.tile .mo{position:absolute;left:14px;bottom:12px;padding:6px 10px;border-radius:99px;background:rgba(9,9,11,.78);font-size:12px;color:#d6d4dc}
.mt{grid-column:3;grid-row:1/span 2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;border-radius:16px;border:1px solid #24242D;background:radial-gradient(80% 60% at 50% 40%,rgba(188,165,245,.16),transparent 70%),#101014;padding:0 26px}
.mt .pj-phone{container-type:inline-size}
${FRAME_CSS}
.hero .pj-phone{right:2%;bottom:-18px;width:19.5%}
.hero .pj-mac{width:88%;margin:0 auto 0 0}
.pj-img{aspect-ratio:16/10}
</style></head><body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="og" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#F6F1FF"/><stop offset=".55" stop-color="#CBB8F8"/><stop offset="1" stop-color="#9C84E6"/></radialGradient>
<linearGradient id="trA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#BCA5F5" stop-opacity="0"/><stop offset="1" stop-color="#CDBBF8" stop-opacity=".85"/></linearGradient>
<linearGradient id="trB" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#BCA5F5" stop-opacity="0"/><stop offset="1" stop-color="#CDBBF8" stop-opacity=".85"/></linearGradient></defs></svg>
${pages.join('\n')}
</body></html>`;

fs.writeFileSync(path.join(out, 'index.html'), html);

// fonts: copy the Instrument Serif + Inter files shipped with the design export
const fontsSrc = process.argv[2];
if (fontsSrc && fs.existsSync(fontsSrc)) {
  fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
  for (const f of fs.readdirSync(fontsSrc)) if (/\.(woff2|css)$/.test(f)) fs.copyFileSync(path.join(fontsSrc, f), path.join(out, 'fonts', f));
}
console.log(`built ${pages.length} pages`);
