// Turns the scraper's free-text "reasons" into the five issue flags we write emails around.
export const ISSUES = ['no_website', 'no_ssl', 'not_responsive', 'seo', 'old_design'];

export const ISSUE_LABEL = {
  no_website: 'No website',
  no_ssl: 'No SSL',
  not_responsive: 'Not mobile-friendly',
  seo: 'SEO gaps',
  old_design: 'Dated design',
};

const RULES = [
  ['no_website', /no website listed|only a social\/directory page/i],
  ['no_ssl', /not on https/i],
  ['not_responsive', /not mobile-friendly|no viewport/i],
  ['seo', /no meta description|no h1|title too short|missing page title|no robots\.txt|thin content|no google analytics/i],
  ['old_design', /no html doctype|uses iframes|broken image|broken link|unoptimised images|no favicon/i],
];

export function classify(reasons = '') {
  const found = new Set();
  for (const [issue, re] of RULES) if (re.test(reasons)) found.add(issue);
  return ISSUES.filter((i) => found.has(i));
}

// Stable key for a combination of issues, e.g. "no_ssl+not_responsive". Used to pick a template.
export const comboKey = (issues) => (issues.length ? ISSUES.filter((i) => issues.includes(i)).join('+') : 'general');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isEmail = (s) => EMAIL_RE.test(String(s || '').trim());

// First name guess from an email local part like "mike.mannen" -> "Mike". Generic inboxes give null.
const GENERIC = new Set(['info', 'sales', 'contact', 'office', 'admin', 'support', 'hello', 'service', 'orders', 'quotes', 'mail', 'team', 'inquiries', 'enquiries']);
export function guessFirstName(email) {
  const local = String(email || '').split('@')[0].toLowerCase();
  const first = local.split(/[._-]/)[0].replace(/[0-9]/g, '');
  if (!first || first.length < 3 || GENERIC.has(first)) return null;
  return first[0].toUpperCase() + first.slice(1);
}
