// Prints each page of portfolio-pdf/index.html with headless Chrome, then merge.py joins them.
// run: node portfolio-pdf/render.mjs   (Chrome stalls when all 21 heavy pages print in one job, so it prints one page at a time)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
if (!chrome) throw new Error('Chrome or Edge not found');

// split index.html into one file per page
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const head = html.slice(0, html.indexOf('<section class="page'));
const pages = html.match(/<section class="page[\s\S]*?<\/section>(?=\s*(?:<section class="page|<\/body>))/g);
fs.rmSync(path.join(dir, 'parts'), { recursive: true, force: true });
fs.mkdirSync(path.join(dir, 'parts'), { recursive: true });
pages.forEach((p, i) => fs.writeFileSync(path.join(dir, 'parts', `pg${String(i + 1).padStart(2, '0')}.html`), head + p + '</body></html>'));
for (const d of ['img', 'fonts']) fs.cpSync(path.join(dir, d), path.join(dir, 'parts', d), { recursive: true });

const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ps-pdf-'));
const port = 9341;
const proc = spawn(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 60; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.find((t) => t.type === 'page')) break; } catch {} await sleep(250); }
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
for (let n = 1; n <= pages.length; n++) {
  const f = path.join(dir, 'parts', `pg${String(n).padStart(2, '0')}.html`);
  await send('Page.navigate', { url: pathToFileURL(f).href });
  await sleep(400);
  for (let i = 0; i < 60; i++) {
    const r = await send('Runtime.evaluate', { expression: `document.readyState==='complete' && [...document.images].every(i=>i.complete) && document.fonts.status==='loaded'`, returnByValue: true });
    if (r.result?.result?.value) break;
    await sleep(300);
  }
  await sleep(500);
  const pdf = await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, transferMode: 'ReturnAsBase64' });
  fs.writeFileSync(path.join(dir, 'parts', `pg${String(n).padStart(2, '0')}.pdf`), Buffer.from(pdf.result.data, 'base64'));
  console.log('page', n);
}
ws.close(); proc.kill();
process.exit(0);
