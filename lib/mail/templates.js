import { ISSUES, ISSUE_LABEL, comboKey } from '@/lib/leads/classify';
import { appUrl } from './client';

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

export function pickIssues(issues) {
  return PRIORITY.filter((i) => issues.includes(i)).slice(0, 3);
}

// Everything needed to render an email for one lead.
export function buildEmail({ lead, mailbox, unsubUrl, address, accent = '#BCA5F5', bookUrl }) {
  const company = lead.name;
  const domain = (lead.domain || '').replace(/^www\./, '') || null;
  const picked = pickIssues(lead.issues || []);
  const key = comboKey(picked);
  const hi = lead.first_name ? `Hi ${lead.first_name},` : `Hi ${company} team,`;
  const subject = (SUBJECTS[picked[0]] || ((c) => `A quick idea for ${c}’s website`))(company, domain);
  const sender = (mailbox.display_name || '').split(' ')[0] || 'The PromptSuite team';
  const cta = bookUrl || `mailto:${mailbox.address}?subject=${encodeURIComponent('Re: ' + subject)}`;

  const intro = picked.length
    ? domain
      ? `I had a look at ${esc(domain)} and noticed ${picked.length > 1 ? 'a few things' : 'something'} that may be costing ${esc(company)} customers:`
      : `I looked for ${esc(company)} online and noticed something that may be costing you customers:`
    : `I had a look at ${esc(company)}’s online presence and I think there are a few quick wins.`;
  const close = 'We build websites, AI agents and CRM systems that work together, and fixing issues like these is usually quick. If it helps, I can send a short outline of what I would change. Worth a quick chat this week?';

  const text = [
    hi, '', intro.replace(/&amp;/g, '&'), '',
    ...picked.map((i) => `- ${BLOCKS[i].text(company)}`), '',
    close, '', `${sender}`, 'PromptSuite', '',
    '--', `You received this because your business is listed publicly. Unsubscribe: ${unsubUrl}`, address,
  ].join('\n');

  const items = picked.map((i) => `
<tr><td style="padding:0 0 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#121216;border:1px solid #24242D;border-radius:12px"><tr>
<td width="8" style="background:${accent};border-radius:12px 0 0 12px;font-size:0">&nbsp;</td>
<td style="padding:16px 18px"><div style="font:500 15px/1.3 Arial,Helvetica,sans-serif;color:#F2F0F5">${esc(BLOCKS[i].title)}</div>
<div style="font:300 14.5px/1.6 Arial,Helvetica,sans-serif;color:#b4b2bd;margin-top:6px">${esc(BLOCKS[i].text(company))}</div></td></tr></table></td></tr>`).join('');

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>${esc(subject)}</title>
<style>
@keyframes ps-spin{to{transform:rotate(360deg)}}
@keyframes ps-ring{0%{transform:scale(1);opacity:.7}100%{transform:scale(1.25,1.8);opacity:0}}
@keyframes ps-shine{0%{transform:translateX(-130%) skewX(-20deg)}60%,100%{transform:translateX(330%) skewX(-20deg)}}
.ps-logo{animation:ps-spin 7s linear infinite}
.ps-ring{animation:ps-ring 1.9s ease-out infinite}
.ps-shine{animation:ps-shine 2.4s ease-in-out infinite}
@media(max-width:520px){.ps-pad{padding:28px 20px!important}.ps-h{font-size:30px!important}}
@media(prefers-reduced-motion:reduce){.ps-logo,.ps-ring,.ps-shine{animation:none!important}}
</style></head>
<body style="margin:0;padding:0;background:#09090B">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(picked.length ? BLOCKS[picked[0]].short : 'a quick idea')} — ${esc(company)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#09090B"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#0c0c0f;border:1px solid #24242D;border-radius:16px">
<tr><td class="ps-pad" style="padding:40px 36px">
<img class="ps-logo" src="${appUrl()}/email/logo.png" width="64" height="64" alt="PromptSuite" style="display:block;border:0">
<div style="font:500 11px/1 'Courier New',monospace;letter-spacing:.12em;text-transform:uppercase;color:#96949F;margin:22px 0 18px">PromptSuite</div>
<h1 class="ps-h" style="margin:0 0 22px;font:400 38px/1.1 Georgia,'Times New Roman',serif;color:#F2F0F5;letter-spacing:-.01em">A quick idea for <em style="color:${accent}">${esc(company)}</em></h1>
<p style="margin:0 0 14px;font:300 15.5px/1.7 Arial,Helvetica,sans-serif;color:#d6d4dc">${esc(hi)}</p>
<p style="margin:0 0 20px;font:300 15.5px/1.7 Arial,Helvetica,sans-serif;color:#b4b2bd">${intro}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${items}</table>
<p style="margin:6px 0 28px;font:300 15.5px/1.7 Arial,Helvetica,sans-serif;color:#b4b2bd">${esc(close)}</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="position:relative">
<span class="ps-ring" style="position:absolute;left:0;top:0;right:0;bottom:0;border:2px solid ${accent};border-radius:999px"></span>
<a href="${esc(cta)}" style="position:relative;display:inline-block;overflow:hidden;background:${accent};color:#09090B;text-decoration:none;font:500 15px/1 Arial,Helvetica,sans-serif;padding:16px 30px;border-radius:999px">Reply for a free outline<span class="ps-shine" style="position:absolute;top:0;bottom:0;left:0;width:36%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent)"></span></a>
</td></tr></table>
<p style="margin:28px 0 0;font:300 14px/1.6 Arial,Helvetica,sans-serif;color:#96949F">${esc(sender)}<br>PromptSuite</p>
<div style="border-top:1px solid #24242D;margin-top:28px;padding-top:18px;font:300 12px/1.6 Arial,Helvetica,sans-serif;color:#6f6d79">
You received this because your business is listed publicly. <a href="${esc(unsubUrl)}" style="color:#96949F">Unsubscribe</a><br>${esc(address)}</div>
</td></tr></table></td></tr></table></body></html>`;

  return { key, subject, html, text, issues: picked };
}

export const SAMPLE_LEAD = (issues) => ({ name: 'Sample Machine Works', first_name: 'Alex', domain: 'www.samplemachine.com', issues });

// A hand-written email from the inbox, wrapped in the same design. `body` is plain text.
export function buildCustomEmail({ subject, body, mailbox, unsubUrl, address, design = true, accent = '#BCA5F5' }) {
  const sender = mailbox.display_name || 'PromptSuite';
  const foot = [unsubUrl && `Unsubscribe: ${unsubUrl}`, address].filter(Boolean).join('\n');
  const text = foot ? `${body}\n\n--\n${foot}` : body;
  const paras = (color) => body.split(/\n{2,}/).map((p) => `<p style="margin:0 0 16px;font:300 15.5px/1.7 Arial,Helvetica,sans-serif;color:${color}">${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const links = `${unsubUrl ? `<a href="${esc(unsubUrl)}" style="color:#96949F">Unsubscribe</a><br>` : ''}${esc(address || '')}`;
  if (!design) {
    return { key: 'custom-plain', text, html: `<!doctype html><html><body style="margin:0;padding:16px;background:#fff">${paras('#111')}<div style="font:12px/1.6 Arial,sans-serif;color:#96949F;margin-top:24px">${links}</div></body></html>` };
  }
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>${esc(subject)}</title>
<style>@keyframes ps-spin{to{transform:rotate(360deg)}}.ps-logo{animation:ps-spin 7s linear infinite}@media(prefers-reduced-motion:reduce){.ps-logo{animation:none!important}}</style></head>
<body style="margin:0;padding:0;background:#09090B"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#09090B"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#0c0c0f;border:1px solid #24242D;border-radius:16px"><tr><td style="padding:36px 32px">
<img class="ps-logo" src="${appUrl()}/email/logo.png" width="56" height="56" alt="PromptSuite" style="display:block;border:0;margin-bottom:24px">
<div style="height:3px;width:44px;background:${accent};border-radius:2px;margin-bottom:24px"></div>
${paras('#d6d4dc')}
<div style="border-top:1px solid #24242D;margin-top:24px;padding-top:16px;font:300 12px/1.6 Arial,Helvetica,sans-serif;color:#6f6d79">${esc(sender)} · PromptSuite<br>${links}</div>
</td></tr></table></td></tr></table></body></html>`;
  return { key: 'custom-design', html, text };
}
