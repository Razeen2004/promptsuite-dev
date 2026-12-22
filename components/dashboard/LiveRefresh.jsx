'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

// Re-reads the page's server data every few seconds while the tab is visible. Typed text and open panels are kept.
export default function LiveRefresh({ every = 5000 }) {
  const router = useRouter();
  const [at, setAt] = useState('');
  useEffect(() => {
    const run = () => {
      if (document.visibilityState !== 'visible') return;
      router.refresh();
      setAt(new Date().toLocaleTimeString('en-GB'));
    };
    const id = setInterval(run, every);
    document.addEventListener('visibilitychange', run);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', run); };
  }, [router, every]);
  return <span className="live" title={at ? `Last checked ${at}` : 'Updates automatically'}><i />Live</span>;
}
