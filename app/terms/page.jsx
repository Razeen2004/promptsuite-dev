import Legal from '@/components/Legal';
import { EMAIL } from '@/lib/content';

export const metadata = { title: 'Terms of Service — PromptSuite', description: 'The terms that apply when you use the PromptSuite website and services.' };

const sections = [
  { id: 'accept', title: 'Acceptance of these terms', body: [
    'By accessing this website or contacting PromptSuite, you agree to these Terms of Service. If you do not agree, please do not use the site.' ] },
  { id: 'services', title: 'Our services', body: [
    'PromptSuite provides website development, AI agents and automation, social media marketing, lead optimization and custom CRM systems. The details, scope, timeline and fees for any project are set out in a written proposal or agreement between you and PromptSuite. If that agreement conflicts with these terms, the agreement controls.' ] },
  { id: 'website', title: 'Using this website', body: [
    'You agree to use the site lawfully and not to:',
    ['attempt to gain unauthorised access to the site or its systems;', 'interfere with its operation or security;', 'submit false, misleading or harmful content through our forms;', 'copy or scrape the site in a way that burdens it or infringes our rights.'] ] },
  { id: 'ip', title: 'Intellectual property', body: [
    'The PromptSuite name, logo, design and the content on this site belong to PromptSuite or its licensors and are protected by law. Ownership of work delivered to a client is governed by the project agreement; unless it says otherwise, we retain rights in our pre-existing tools, methods and components.' ] },
  { id: 'client', title: 'Client responsibilities', body: [
    'For client projects, you agree to provide accurate information, timely feedback and the access and materials we reasonably need, and you confirm you have the right to use any content you give us.' ] },
  { id: 'thirdparty', title: 'Third-party services and links', body: [
    'Our work and this site may rely on or link to third-party tools and websites. We do not control them and are not responsible for their content, availability or practices.' ] },
  { id: 'disclaimer', title: 'Disclaimers', body: [
    'This website and its content are provided “as is” and “as available” without warranties of any kind, to the fullest extent permitted by law. Case-study frames and examples shown on the site are illustrative unless stated otherwise.' ] },
  { id: 'liability', title: 'Limitation of liability', body: [
    'To the fullest extent permitted by law, PromptSuite will not be liable for indirect, incidental, special, consequential or punitive damages, or for lost profits, revenue or data, arising from your use of the website. Liability for project services is governed by the applicable agreement.' ] },
  { id: 'law', title: 'Governing law', body: [
    'These terms are governed by the laws of the United States and the state in which PromptSuite is organised, without regard to conflict-of-law rules. Any dispute will be handled in the courts located there, unless a project agreement says otherwise.' ] },
  { id: 'changes', title: 'Changes to these terms', body: [
    'We may update these terms from time to time. Continued use of the site after an update means you accept the revised terms. The “last updated” date above shows the current version.' ] },
  { id: 'contact', title: 'Contact us', body: [ `Questions about these terms? Email ${EMAIL}.` ] },
];

export default function Terms() {
  return <Legal eyebrow="Legal" title={<>Terms of <em>Service.</em></>} intro="These terms set out the rules for using the PromptSuite website and how our services are offered. Please read them carefully." sections={sections} />;
}
