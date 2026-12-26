'use client';

import { useActionState } from 'react';

export default function CheckEmail({ action, check }) {
  const [detail, submit, pending] = useActionState(async () => {
    try { return await action(); }
    catch { return 'Check failed. Please try again.'; }
  }, null);
  return (
    <form action={submit}>
      <div className="row-b">
        <span className="lbl">Email verification</span>
        <button className="bt" disabled={pending}>{pending ? 'Checking…' : check ? 'Check again' : 'Verify email'}</button>
      </div>
      <p role="status" style={{ margin: '8px 0' }}>{detail || check?.detail || 'Not checked yet'}</p>
      <div className="sub">{check?.at && new Date(check.at).toISOString().slice(0, 10) + ' · '}
        Checks address format and domain routing only.
      </div>
    </form>
  );
}
