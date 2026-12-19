'use client';
import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';

// Fades/slides `.rv` elements in as they scroll into view (staggered within a row).
export default function Reveal() {
  const path = usePathname();
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let pending = [...document.querySelectorAll('.rv')];
    pending.forEach((el) => {
      const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('rv'));
      el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 5) * 90}ms`;
      el.dataset.r = '0';
    });
    let raf = 0;
    const check = () => {
      raf = 0;
      const limit = window.innerHeight * 0.92;
      pending = pending.filter((el) => {
        if (el.getBoundingClientRect().top < limit) {
          el.dataset.r = '1';
          setTimeout(() => { el.style.transitionDelay = ''; }, 1500);
          return false;
        }
        return true;
      });
      if (!pending.length) stop();
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    const stop = () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    check();
    return () => { stop(); cancelAnimationFrame(raf); };
  }, [path]);
  return null;
}
