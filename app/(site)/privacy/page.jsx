import Legal from '@/components/Legal';
import { EMAIL } from '@/lib/content';

export const metadata = { title: 'Privacy Policy — PromptSuite', description: 'How PromptSuite collects, uses and protects your information.' };

const sections = [
  { id: 'collect', title: 'Information we collect', body: [
    'We collect only what we need to respond to you and to run this website.',
    ['Information you give us: your name, email address, company, the services you are interested in, budget range and the message you write in our contact form or send by email.', 'Basic technical data: browser type, device, pages visited and approximate location derived from your IP address, collected through standard server logs and, where enabled, privacy-respecting analytics.'] ] },
  { id: 'use', title: 'How we use it', body: [
    'We use your information to:',
    ['respond to enquiries and schedule calls;', 'prepare proposals and deliver the services you request;', 'keep the website secure, fast and working properly;', 'understand, in aggregate, how the site is used so we can improve it.'],
    'We do not sell your personal information.' ] },
  { id: 'sharing', title: 'Who we share it with', body: [
    'We share information only with service providers who help us operate (for example email, hosting, scheduling and analytics tools), and only as needed for them to do that work. We may also disclose information if required by law or to protect our rights, users or the public.' ] },
  { id: 'cookies', title: 'Cookies and analytics', body: [
    'This website uses only the cookies and similar technologies needed for it to function and, if enabled, to measure traffic in aggregate. You can block or delete cookies in your browser settings; the site will continue to work.' ] },
  { id: 'retention', title: 'How long we keep it', body: [
    'We keep enquiry information for as long as it is needed to respond to you and to maintain a business relationship, and for any period required by law. You can ask us to delete it at any time.' ] },
  { id: 'rights', title: 'Your choices and rights', body: [
    'Depending on where you live, you may have the right to access, correct, delete or export your personal information, and to object to or restrict certain processing. To make a request, email us at the address below and we will respond within a reasonable time.' ] },
  { id: 'security', title: 'Security', body: [
    'We use reasonable technical and organisational measures to protect your information. No method of transmission or storage is completely secure, so we cannot guarantee absolute security.' ] },
  { id: 'children', title: 'Children', body: [
    'Our services are for businesses and are not directed to children under 13. We do not knowingly collect information from children.' ] },
  { id: 'changes', title: 'Changes to this policy', body: [
    'We may update this policy from time to time. The “last updated” date above shows when it last changed, and material changes will be highlighted on this page.' ] },
  { id: 'contact', title: 'Contact us', body: [ `For privacy questions or requests, email ${EMAIL}. We are based in the United States.` ] },
];

export default function Privacy() {
  return <Legal eyebrow="Legal" title={<>Privacy <em>Policy.</em></>} intro="Your privacy matters to us. This policy explains what information PromptSuite collects through this website, how we use it, and the choices you have." sections={sections} />;
}
