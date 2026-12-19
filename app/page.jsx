import Hero from '@/components/Hero';
import Problem from '@/components/Problem';
import Services from '@/components/Services';
import System from '@/components/System';
import Work from '@/components/Work';
import Process from '@/components/Process';
import About from '@/components/About';
import Faq from '@/components/Faq';
import CtaBand from '@/components/CtaBand';

export default function Home() {
  return (
    <>
      <Hero />
      <Problem />
      <Services />
      <System />
      <Work />
      <Process />
      <About />
      <Faq />
      <CtaBand />
    </>
  );
}
