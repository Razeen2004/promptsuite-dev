import '../globals.css';
import { serif, sans, mono } from '@/lib/fonts';
import SvgDefs from '@/components/SvgDefs';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Reveal from '@/components/Reveal';
import Preloader from '@/components/Preloader';


export const metadata = {
  title: 'PromptSuite — Websites, AI agents, marketing and CRM',
  description: 'Websites, AI agents, marketing and custom CRM systems. Built to work together, designed to grow your business.',
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#09090B' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${serif.variable} ${sans.variable} ${mono.variable} is-loading`}>
      <body>
        <noscript><style>{`.pl-wrap{display:none!important}html.is-loading{overflow:auto!important}html.is-loading .pg *{animation-play-state:running!important}`}</style></noscript>
        <SvgDefs />
        <Preloader />
        <Reveal />
        <div className="pg">
          <Header />
          <main>{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
