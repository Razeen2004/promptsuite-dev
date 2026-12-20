// Mock data for the outreach dashboard. Replace with real queries when connecting the backend.
export const THREADS = [
  { id: 0, folder: 'inbox', name: 'Daniel Ortiz', first: 'Daniel', email: 'daniel@ortizpartners.example', company: 'Ortiz & Partners', subject: 'Re: A quick idea for Ortiz & Partners', preview: 'Yes, we’re looking for a rebuild of our site…', time: '12m', unread: true, stage: 'Interested', sent: '19 Dec, 10:12', p1: 'Hi Razeen, thanks for reaching out. Yes, we’re looking at a rebuild of our website this quarter. The current one is slow and doesn’t bring in enquiries.', p2: 'Could you send a short outline of what you’d change, and roughly what a project like this involves?' },
  { id: 1, folder: 'inbox', name: 'Priya Nair', first: 'Priya', email: 'priya@nairwellness.example', company: 'Nair Wellness', subject: 'Re: A quick idea for Nair Wellness', preview: 'Can you send examples of your work?', time: '2h', unread: true, stage: 'Asked for work', sent: '19 Dec, 09:41', p1: 'Hello, this is interesting timing. Before we talk, can you send a few examples of sites you’ve built for similar businesses?', p2: 'We take bookings online, so anything that connects the site to a calendar would be useful.' },
  { id: 2, folder: 'inbox', name: 'Hamza Sheikh', first: 'Hamza', email: 'hamza@sheikhtraders.example', company: 'Sheikh Traders', subject: 'Re: A quick idea for Sheikh Traders', preview: 'Please call me on Thursday afternoon.', time: '5h', unread: true, stage: 'Call requested', sent: '18 Dec, 15:02', p1: 'Salaam Razeen, your message came at the right time. I’d prefer to talk on the phone.', p2: 'Please call me on Thursday afternoon. Any time after 2pm is fine.' },
  { id: 3, folder: 'inbox', name: 'Mia Lindgren', first: 'Mia', email: 'mia@lindgrenhome.example', company: 'Lindgren Home', subject: 'Automatic reply: A quick idea for Lindgren Home', preview: 'I’m away until 4 January with limited email…', time: '1d', unread: false, stage: 'Auto-reply', sent: '19 Dec, 11:30', p1: 'Thank you for your email. I am away until 4 January with limited access to email.', p2: 'For urgent matters please contact the main office.' },
  { id: 4, folder: 'sent', name: 'Amelia Hart', first: 'Amelia', email: 'amelia@hartdental.example', company: 'Hart & Co Dental', subject: 'A quick idea for Hart & Co Dental', preview: 'Hi Amelia, I had a look at Hart & Co Dental’s…', time: '1h', unread: false, stage: 'Sent', sent: '20 Dec, 13:02', p1: 'Hi Amelia, I had a look at Hart & Co Dental’s website and noticed a few quick wins that could bring you more enquiries.', p2: 'Worth a quick chat this week? Razeen, PromptSuite.' },
  { id: 5, folder: 'sent', name: 'Tom Becker', first: 'Tom', email: 'tom@beckerauto.example', company: 'Becker Auto', subject: 'A quick idea for Becker Auto', preview: 'Hi Tom, I had a look at Becker Auto’s website…', time: '3h', unread: false, stage: 'Sent', sent: '20 Dec, 11:15', p1: 'Hi Tom, I had a look at Becker Auto’s website and noticed a few quick wins that could bring you more enquiries.', p2: 'Worth a quick chat this week? Razeen, PromptSuite.' },
  { id: 6, folder: 'archive', name: 'Marcus Webb', first: 'Marcus', email: 'marcus@webblogistics.example', company: 'Webb Logistics', subject: 'Re: A quick idea for Webb Logistics', preview: 'Not interested right now, thanks.', time: '3d', unread: false, stage: 'Not interested', sent: '17 Dec, 09:30', p1: 'Thanks for getting in touch, but we are not looking for any changes right now.', p2: 'Please remove me from your list.' },
];

export const USERS = [
  { ini: 'R', name: 'Razeen Baig', addr: 'outreach@promptsuite.com', fwTo: 'razeen@gmail.example', usage: '62 / 80 today' },
  { ini: 'S', name: 'Sales desk', addr: 'sales@promptsuite.com', fwTo: 'team@promptsuite.com', usage: '18 / 40 today' },
  { ini: 'H', name: 'Hello inbox', addr: 'hello@promptsuite.com', fwTo: 'razeen@gmail.example', usage: 'Receive only' },
];

const tp = (name, sub, subject, h1, h2, p1, p2, cta) => ({
  name, sub, subject, h1, h2, p1, p2, cta,
  body: 'Hi {first_name},\n\n' + p1.replace('Hi {first_name}, ', '') + '\n\n' + p2 + '\n\nRazeen\nPromptSuite',
});

export const TEMPLATES = [
  tp('Intro email', 'First message to a new lead', 'A quick idea for {company}’s website', 'A quick idea for', '{company}', 'Hi {first_name}, I had a look at your website and noticed a few quick wins that could bring you more enquiries.', 'If it’s useful, I can send a short outline of what I’d change.', 'Book a 15 minute call'),
  tp('Follow-up', 'Gentle nudge after no reply', 'Following up on my last note', 'Still worth a', 'quick look?', 'Hi {first_name}, I wanted to follow up in case my last email got buried.', 'Happy to share a couple of examples that fit {company}.', 'See examples of our work'),
  tp('Book a call', 'When they say yes', 'Let’s find a time to talk', 'Let’s talk', 'this week.', 'Hi {first_name}, great to hear from you. Pick any time that suits you and I’ll be there.', 'It only takes 15 minutes.', 'Choose a time'),
];

export const CONTACTS = [
  ['Daniel Ortiz', 'Ortiz & Partners', 'daniel@ortizpartners.example', 'Replied', 'on', 'Interested', '12m'],
  ['Priya Nair', 'Nair Wellness', 'priya@nairwellness.example', 'Replied', 'on', 'Asked for work', '2h'],
  ['Tom Becker', 'Becker Auto', 'tom@beckerauto.example', 'Sent', '', 'Lead', 'Today'],
  ['Info desk', 'Bright Smile', 'info@brightsmile.example', 'Bounced', 'wn', 'Removed', '41m'],
  ['Amelia Hart', 'Hart & Co Dental', 'amelia@hartdental.example', 'Queued', '', 'Lead', '14:30'],
  ['Marcus Webb', 'Webb Logistics', 'marcus@webblogistics.example', 'Queued', '', 'Lead', '14:30'],
];
