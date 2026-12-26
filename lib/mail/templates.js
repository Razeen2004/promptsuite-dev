import { ISSUES, ISSUE_LABEL, comboKey } from '@/lib/leads/classify';
import { appUrl } from './client';
import { auditPage } from './unsub';

// One email per issue combination. Each combination is built from the same per-issue blocks, so every
// combination reads naturally, up to the three most important issues, in a fixed order of importance.
const PRIORITY = ['no_website', 'no_ssl', 'not_responsive', 'seo', 'old_design'];

const BLOCKS = {
  no_website: {
    title: 'No website at all',
    text: (c) => `I couldn't find a website for ${c}. Today most customers look a business up online before they call, so you're missing them.`,
    short: 'no website to find',
  },
  no_ssl: {
    title: 'Browsers warn visitors it’s “Not secure”',
    text: () => 'Your site loads over plain HTTP, so browsers show a “Not secure” warning. Many visitors leave at that point, and Google ranks it lower.',
    short: 'a “Not secure” browser warning',
  },
  not_responsive: {
    title: 'It doesn’t fit phone screens',
    text: () => 'The site isn’t built for phones. Most local searches happen on mobile, and people have to pinch and zoom to read it.',
    short: 'it isn’t built for phones',
  },
  seo: {
    title: 'Basic search (SEO) gaps',
    text: () => 'A few search basics are missing, such as page descriptions, proper headings and indexing signals. That makes it harder for local customers to find you when they search.',
    short: 'basic search gaps',
  },
  old_design: {
    title: 'Dated design and technical leftovers',
    text: () => 'The design looks dated and has technical leftovers (heavy images, broken links or images). It loads slower and is harder for new customers to trust.',
    short: 'a dated, slower design',
  },
};

const SUBJECTS = {
  no_website: (c) => `${c}: a quick idea to get found online`,
  no_ssl: (c, d) => `Visitors may see “Not secure” on ${d || 'your website'}`,
  not_responsive: (c, d) => `How ${d || 'your website'} looks on a phone`,
  seo: (c) => `${c}: a few quick wins for getting found on Google`,
  old_design: (c) => `A quick idea for ${c}’s website`,
};

export const COMBO_KEYS = (() => {
  const out = [];
  for (let m = 1; m < 1 << ISSUES.length; m++) out.push(comboKey(ISSUES.filter((_, i) => m & (1 << i))));
  return out;
})();

export const comboLabel = (key) => (key === 'general' ? 'General' : key.split('+').map((k) => ISSUE_LABEL[k]).join(' + '));

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const SANS = 'Arial,Helvetica,sans-serif';
const SERIF = "Georgia,'Times New Roman',serif";
const P = `margin:0 0 16px;font:300 15.5px/1.7 ${SANS};color:#b4b2bd`;

// Optional postal address for the footer. Email addresses are left out, and so is a bare company name
// (it is already at the top of the email).
const footerLine = (a) => {
  const line = String(a || '').replace(/[^\s,;<>()]+@[^\s,;<>()]+/g, '').replace(/^[\s,;|()<>-]+|[\s,;|()<>-]+$/g, '');
  return /^promptsuite$/i.test(line) ? '' : line;
};

// The dark brand card, with no page background around it, so it sits on whatever the mail app shows.
// The logo moves because it is a GIF: Gmail and Outlook remove CSS animation.
const shell = ({ subject, preview = '', inner, footer }) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>${esc(subject)}</title>
<style>@media(max-width:520px){.ps-frame{padding:5px!important}.ps-pad{padding:28px 20px!important}.ps-h{font-size:30px!important}}</style></head>
<body style="margin:0;padding:0">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:12px 6px">
<table role="presentation" width="660" cellpadding="0" cellspacing="0" style="width:100%;max-width:660px;border-collapse:separate;border-radius:22px"><tr><td class="ps-frame" bgcolor="#BCA5F5" style="padding:10px;background:#BCA5F5;border-radius:22px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#0c0c0f" style="background:#0c0c0f;border-radius:14px">
<tr><td class="ps-pad" style="padding:38px 36px">
<img src="${appUrl()}/email/logo-spin-v2.gif" width="64" height="64" alt="PromptSuite" style="display:block;border:0;color:#F2F0F5">
<div style="font:500 11px/1 'Courier New',monospace;letter-spacing:.12em;text-transform:uppercase;color:#96949F;margin:20px 0 22px">PromptSuite</div>
${inner}
<div style="border-top:1px solid #24242D;margin-top:28px;padding-top:18px;font:300 12px/1.7 ${SANS};color:#7d7b87">${footer}</div>
</td></tr></table></td></tr></table></td></tr></table></body></html>`;

// Our portfolio is linked, not attached: attachments push cold email into spam folders.
// Each topic has its own version, opening with a question about that problem (see portfolio-pdf/).
const portfolioUrl = (topic) => `${appUrl()}${topic ? `/portfolio/${topic}.pdf` : '/PromptSuite-Portfolio.pdf'}`;
const portfolioLink = (accent, topic) => `<p style="margin:0;font:300 14.5px/1.6 ${SANS};color:#b4b2bd"><a href="${portfolioUrl(topic)}" style="color:${accent};text-decoration:underline">See our recent work (PDF, 1.5 MB)</a></p>`;

export function pickIssues(issues) {
  return PRIORITY.filter((i) => issues.includes(i)).slice(0, 3);
}

// Everything needed to render an email for one lead.
export function buildEmail({ lead, mailbox, unsubUrl, address, interestUrl, accent = '#BCA5F5', bookUrl }) {
  const company = lead.name;
  const domain = (lead.domain || '').replace(/^www\./, '') || null;
  const picked = pickIssues(lead.issues || []);
  const key = comboKey(picked);
  const hi = lead.first_name ? `Hi ${lead.first_name},` : `Hi ${company} team,`;
  const subject = (SUBJECTS[picked[0]] || ((c) => `A quick idea for ${c}’s website`))(company, domain);
  const sender = (mailbox.display_name || '').split(' ')[0] || 'The PromptSuite team';
  const audit = lead.id ? auditPage(lead.id) : `${appUrl()}/audit/sample`;
  const cta = bookUrl || interestUrl;

  const intro = picked.length
    ? domain
      ? `I had a look at ${esc(domain)} and noticed ${picked.length > 1 ? 'a few things' : 'something'} that may be costing ${esc(company)} customers:`
      : `I looked for ${esc(company)} online and noticed something that may be costing you customers:`
    : `I had a look at ${esc(company)}’s online presence and I think there are a few quick wins.`;
  const close = 'I put together a short website review with practical next steps for your team. You can read it without signing in.';

  const text = [
    hi, '', intro.replace(/&amp;/g, '&'), '',
    ...picked.map((i) => `- ${BLOCKS[i].text(company)}`), '',
    close, '', `View your website audit: ${audit}`, '', `See our recent work (PDF): ${portfolioUrl(picked[0])}`, '', ...(cta ? [`${bookUrl ? 'Book a call' : 'Get the free outline'}: ${cta}`, ''] : []), `${sender}`, 'PromptSuite', '',
    '--', `You received this because your business is listed publicly. Unsubscribe: ${unsubUrl}`, footerLine(address),
  ].join('\n');

  const items = picked.map((i) => `
<tr><td style="padding:0 0 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#121216;border:1px solid #24242D;border-radius:12px"><tr>
<td width="8" style="background:${accent};border-radius:12px 0 0 12px;font-size:0">&nbsp;</td>
<td style="padding:16px 18px"><div style="font:500 15px/1.3 ${SANS};color:#F2F0F5">${esc(BLOCKS[i].title)}</div>
<div style="font:300 14.5px/1.6 ${SANS};color:#b4b2bd;margin-top:6px">${esc(BLOCKS[i].text(company))}</div></td></tr></table></td></tr>`).join('');

  const html = shell({
    subject,
    preview: `${picked.length ? BLOCKS[picked[0]].short : 'a quick idea'} — ${company}`,
    inner: `<h1 class="ps-h" style="margin:0 0 22px;font:400 36px/1.15 ${SERIF};color:#F2F0F5;letter-spacing:-.01em">A quick idea for <em style="color:${accent}">${esc(company)}</em></h1>
<p style="${P};color:#d6d4dc">${esc(hi)}</p>
<p style="${P}">${intro}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${items}</table>
<p style="${P};margin-top:6px">${esc(close)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:10px 0"><tr><td bgcolor="${accent}" style="background:${accent};border-radius:999px">
<a href="${esc(audit)}" style="display:inline-block;color:#09090B;text-decoration:none;font:700 15px/1 ${SANS};padding:17px 32px;border-radius:999px">View my website audit &rarr;</a></td></tr></table>
<p style="margin:0 0 24px;font:300 13px/1.6 ${SANS};color:#96949F">${cta ? `<a style="color:${accent}" href="${esc(cta)}">${bookUrl ? 'Book a call' : 'Request a free outline'}</a> or ` : 'You can '}reply to this email.</p>
<div style="margin:0 0 24px">${portfolioLink(accent, picked[0])}</div>
<p style="margin:0;font:300 14px/1.6 ${SANS};color:#96949F">${esc(sender)}<br>PromptSuite</p>`,
    footer: `You received this because your business is listed publicly. <a href="${esc(unsubUrl)}" style="color:#96949F">Unsubscribe</a>${footerLine(address) ? `<br>${esc(footerLine(address))}` : ''}`,
  });

  return { key, subject, html, text, issues: picked };
}

export const SAMPLE_LEAD = (issues) => ({ name: 'Sample Machine Works', first_name: 'Alex', domain: 'www.samplemachine.com', issues });

// A hand-written email from the inbox, wrapped in the same design. `body` is plain text.
export function buildCustomEmail({ subject, body, mailbox, unsubUrl, address: rawAddress, design = true }) {
  const sender = mailbox.display_name || 'PromptSuite';
  const address = footerLine(rawAddress);
  const foot = [unsubUrl && `Unsubscribe: ${unsubUrl}`, address].filter(Boolean).join('\n');
  const text = foot ? `${body}\n\n--\n${foot}` : body;
  const paras = (style) => body.split(/\n{2,}/).map((p) => `<p style="${style}">${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const links = `${unsubUrl ? `<a href="${esc(unsubUrl)}" style="color:#96949F">Unsubscribe</a><br>` : ''}${esc(address)}`;
  if (!design) {
    return { key: 'custom-plain', text, html: `<!doctype html><html><body style="margin:0;padding:16px">${paras(`margin:0 0 16px;font:15px/1.7 ${SANS};color:#111`)}<div style="font:12px/1.6 ${SANS};color:#8b8896;margin-top:24px">${links}</div></body></html>` };
  }
  const html = shell({ subject, preview: body.slice(0, 90), inner: paras(`${P};color:#d6d4dc`) + portfolioLink('#BCA5F5'), footer: `${links}` });
  return { key: 'custom-design', html, text };
}
