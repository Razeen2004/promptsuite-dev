import '../dashboard.css';
import { serif, sans, mono } from '@/lib/fonts';
import SvgDefs from '@/components/SvgDefs';

export const metadata = {
  title: { default: 'PromptSuite Outreach', template: '%s — PromptSuite Outreach' },
  robots: { index: false, follow: false },
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#09090B' };

export default function AppLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <SvgDefs />
        {children}
      </body>
    </html>
  );
}
