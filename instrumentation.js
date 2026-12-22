// Starts the sending worker once per server process (Node runtime only).
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  if (process.env.WORKER === 'off' || !process.env.DATABASE_URL) return;
  const g = globalThis;
  if (g.__psWorker) return;
  const { tick } = await import('./lib/send/engine');
  const { pollReplies } = await import('./lib/send/poll');
  g.__psWorker = setInterval(() => { tick(); }, 15 * 1000);
  g.__psWorker.unref?.();
  setInterval(() => { pollReplies(); }, 30 * 1000).unref?.();
  console.log('[engine] worker started (sends checked every 15s, replies every 30s)');
}
