'use client';
import { useRef } from 'react';

// Big footer wordmark: the part under the cursor lights up in lilac.
export default function FooterWordmark() {
  const ref = useRef(null);
  const move = (e) => {
    const el = ref.current;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="sf wm"
      onPointerMove={move}
      onPointerEnter={move}
    >
      PromptSuite
    </div>
  );
}
