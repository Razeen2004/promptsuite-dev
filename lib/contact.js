export const SERVICES = ['Website', 'AI agent & automation', 'Social media marketing', 'Lead optimization', 'Custom CRM', 'Not sure yet'];

export function validate(v) {
  const e = {};
  if (!v.name || v.name.trim().length < 2) e.name = 'Please tell us your name.';
  if (!v.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'Enter a valid email address.';
  if (!v.message || v.message.trim().length < 10) e.message = 'Tell us a little about your project (10+ characters).';
  return e;
}
