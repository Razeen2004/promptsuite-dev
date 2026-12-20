// Starts the sending worker once per server process (Node runtime only).
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  if (process.env.WORKER === 'off' || !process.env.DATABASE_URL) return;
  const g = globalThis;
  if (g.__psWorker) return;
  const { tick } = await import('./lib/send/engine');
  g.__psWorker = setInterval(() => { tick(); }, 60 * 1000);
  g.__psWorker.unref?.();
  console.log('[engine] sending worker started (checks every 60s)');
}
