'use client';
import { useRouter } from 'next/navigation';

// A GET filter form that applies as soon as a dropdown changes (Enter still submits the search box).
export default function AutoForm({ action, className, children }) {
  const router = useRouter();
  const go = (form) => {
    const u = new URLSearchParams();
    for (const [k, v] of new FormData(form)) if (v) u.set(k, v);
    router.push(u.size ? `${action}?${u}` : action, { scroll: false });
  };
  return (
    <form className={className} action={action} onSubmit={(e) => { e.preventDefault(); go(e.currentTarget); }} onChange={(e) => e.target.tagName === 'SELECT' && go(e.currentTarget)}>
      {children}
    </form>
  );
}
