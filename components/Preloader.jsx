'use client';
import { useEffect, useState } from 'react';

const MIN_MS = 1600; // shortest time the loader stays up so the animation can play

export default function Preloader() {
  const [pct, setPct] = useState(0);
  const [phase, setPhase] = useState('in'); // in | out | gone

  useEffect(() => {
    const root = document.documentElement;
    const start = performance.now();
    let loaded = document.readyState === 'complete';
    const onLoad = () => { loaded = true; };
    if (!loaded) window.addEventListener('load', onLoad);
    let raf;
    let finishing = false;
    const tick = (now) => {
      const t = now - start;
      // eases toward 90% while the page loads, then completes
      let p = 90 * (1 - Math.exp(-t / 650));
      if (loaded && t >= MIN_MS) finishing = true;
      if (finishing) p = 100;
      setPct((prev) => (finishing ? 100 : Math.max(prev, p)));
      if (finishing) {
        setTimeout(() => { setPhase('out'); root.classList.remove('is-loading'); }, 350);
        setTimeout(() => setPhase('gone'), 1250);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('load', onLoad); };
  }, []);

  if (phase === 'gone') return null;
  const n = Math.round(pct);
  return (
    <div className={`pl-wrap ${phase === 'out' ? 'out' : ''}`} role="progressbar" aria-label="Loading PromptSuite" aria-valuemin={0} aria-valuemax={100} aria-valuenow={n}>
      <div className="pl-grid" aria-hidden="true" />
      <div className="pl-core">
        <svg className="pl-logo" width="92" height="92" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="26" fill="none" stroke="#4a4a5a" strokeWidth=".6" />
          <circle cx="32" cy="32" r="18" fill="none" stroke="#33333f" strokeWidth=".5" strokeDasharray="1 3" />
          <g>
            <animateTransform attributeName="transform" type="rotate" from="0 32 32" to="360 32 32" dur="2.4s" repeatCount="indefinite" />
            <path d="M15.3 12.1 A26 26 0 0 1 51.9 15.3" fill="none" stroke="url(#trA)" strokeWidth="6" strokeLinecap="round" filter="url(#fbS)" />
            <path d="M48.7 51.9 A26 26 0 0 1 12.1 48.7" fill="none" stroke="url(#trB)" strokeWidth="6" strokeLinecap="round" filter="url(#fbS)" />
            <circle cx="51.9" cy="15.3" r="6.5" fill="url(#og)" />
            <circle cx="12.1" cy="48.7" r="6.5" fill="url(#og)" />
          </g>
          <circle cx="32" cy="32" r="3.2" fill="#E9E0FF" />
        </svg>
        <div className="pl-name sf">Prompt<em>Suite</em></div>
        <div className="pl-bar" aria-hidden="true">
          <div className="pl-fill" style={{ transform: `scaleX(${pct / 100})` }}><i /></div>
        </div>
        <div className="pl-meta mo" aria-hidden="true"><span>Connecting systems</span><span>{String(n).padStart(3, '0')}</span></div>
      </div>
    </div>
  );
}
