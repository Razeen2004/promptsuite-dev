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

// First name guess, only from addresses that clearly look like "first.last@" or "first_last@".
// Anything ambiguous ("kmartine@", "thermo3@", "info@") returns null so the email greets the company instead
// of a wrong name.
const GENERIC = new Set(['info', 'sales', 'contact', 'office', 'admin', 'support', 'hello', 'service', 'orders', 'quotes', 'mail', 'team', 'inquiries', 'enquiries', 'accounting', 'billing', 'customer', 'parts', 'pro']);
const ROLE = /^(support|sales|accounting|billing|invoice|service|info|parts|shop|machine|orders|quotes|office|admin|team|mail|dept|department|contact|hr|ap|ar|tech|rfq|purchasing)/;
export function guessFirstName(email) {
  const parts = String(email || '').split('@')[0].toLowerCase().split(/[._-]/);
  if (parts.length !== 2) return null;
  const [first, last] = parts;
  if (!/^[a-z]{3,10}$/.test(first) || !/^[a-z]{2,15}$/.test(last)) return null;
  if (GENERIC.has(first) || ROLE.test(first) || ROLE.test(last)) return null;
  return first[0].toUpperCase() + first.slice(1);
}
