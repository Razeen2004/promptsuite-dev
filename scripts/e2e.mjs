// End-to-end test of the dashboard against a throwaway Docker stack. It never sends real email (no Resend key).
//   docker compose -p pstest -f docker-compose.yml -f docker-compose.local.yml --env-file test.env up -d --build      (test.env: PORT=3222, COOKIE_SECURE=false, no RESEND_API_KEY)
//   node scripts/e2e.mjs test.env houston.csv miami.csv
//   docker compose -p pstest -f docker-compose.yml -f docker-compose.local.yml --env-file test.env down -v
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
const env = Object.fromEntries(fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]));
const B = 'http://localhost:3222';
const sql = (q) => execSync(`docker exec -i ${env.DB_CONTAINER || 'promptsuite-db'} psql -U promptsuite -d promptsuite -tAc "${q}"`).toString().trim();
let fail = 0;
const ok = (c, m, x = '') => { console.log(c ? 'PASS' : 'FAIL', m, c ? '' : x); if (!c) fail++; };
async function call(jar, method, url, body, headers = {}) {
  const r = await fetch(B + url, { method, redirect: 'manual', headers: { ...(jar?.c ? { cookie: jar.c } : {}), ...(body && !(body instanceof FormData) ? { 'content-type': 'application/json' } : {}), ...headers }, body: body instanceof FormData || typeof body === 'string' ? body : body && JSON.stringify(body) });
  const sc = r.headers.get('set-cookie'); if (sc && jar) jar.c = sc.split(';')[0];
  const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch {}
  return { s: r.status, j, t };
}
const admin = {}, mem = {};
for (const p of ['/', '/about', '/contact', '/login']) ok((await call(null, 'GET', p)).s === 200, 'page ' + p);
ok((await call(null, 'GET', '/dashboard')).s === 307, 'dashboard gated');
ok((await call(admin, 'POST', '/api/auth/login', { email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD })).s === 200, 'admin login');
const u = await call(admin, 'POST', '/api/users', { name: 'Mem', email: 'mem@test.local', role: 'member', password: env.ADMIN_PASSWORD });
ok(u.s === 200, 'create user', u.t);
const m1 = await call(admin, 'POST', '/api/mailboxes', { address: 'a@mail.test', displayName: 'A', dailyLimit: 80, forwardTo: 'boss@elsewhere.test' });
const m2 = await call(admin, 'POST', '/api/mailboxes', { address: 'b@mail.test', displayName: 'B', dailyLimit: 80, userId: u.j.user?.id });
const ro = await call(admin, 'POST', '/api/mailboxes', { address: 'ro@mail.test', receiveOnly: true });
ok(m1.s === 200 && m2.s === 200 && ro.s === 200, 'create mailboxes', m1.t + m2.t);
ok((await call(mem, 'POST', '/api/auth/login', { email: 'mem@test.local', password: env.ADMIN_PASSWORD })).s === 200, 'member login');
ok((await call(mem, 'POST', '/api/mailboxes', { address: 'x@mail.test' })).s === 403, 'member cannot create mailbox');
const fd = new FormData();
let rows = 0;
for (const [i, list] of [[3, 'Houston'], [4, 'Miami']]) {
  if (!process.argv[i]) continue;
  fd.set('file', new Blob([fs.readFileSync(process.argv[i])]), 'best_leads.csv'); fd.set('list', list);
  const imp = await call(admin, 'POST', '/api/leads/import', fd);
  rows += imp.j.stats?.rows || 0;
  console.log('  ', list, JSON.stringify(imp.j.stats));
  ok(imp.s === 200 && imp.j.stats.created + imp.j.stats.updated === imp.j.stats.rows - imp.j.stats.noName - imp.j.stats.noEmail - imp.j.stats.invalidEmail, 'import ' + list, imp.t.slice(0, 200));
  const again = await call(admin, 'POST', '/api/leads/import', fd);
  ok(again.j.stats?.created === 0, 're-import ' + list + ' adds nothing', again.t.slice(0, 200));
}
console.log('   contacts in database:', sql('select count(*) from leads'), 'of', rows, 'rows; by list', sql("select string_agg(source||' '||n, ', ') from (select source, count(*) n from leads group by 1) x"));
ok(sql("select count(*) from leads where state is null and address is not null").padStart(4, '0') < '0050', 'state parsed from address', sql("select count(*) from leads where state is null and address is not null"));
const base = { name: 'T', dailyLimit: 80, windowStart: '00:00', windowEnd: '23:59', timezone: 'UTC', maxLeads: 3 };
ok((await call(mem, 'POST', '/api/campaigns', { ...base, mailboxId: m1.j.id })).s === 422, 'member cannot use other mailbox');
ok((await call(admin, 'POST', '/api/campaigns', { ...base, mailboxId: ro.j.id })).s === 422, 'receive-only refused');
const c = await call(admin, 'POST', '/api/campaigns', { ...base, mailboxId: m1.j.id });
ok(c.j.leads === 3, 'campaign with 3 leads', c.t);
ok((await call(admin, 'PATCH', '/api/campaigns', { id: c.j.id, action: 'start' })).s === 200, 'start');
ok((await call(admin, 'PATCH', '/api/campaigns', { id: c.j.id, action: 'delete' })).s === 422, 'cannot delete running');
// a campaign for one list, and one that must not send before its start date
const byList = await call(admin, 'POST', '/api/campaigns', { ...base, name: 'Miami later', list: 'Miami', maxLeads: 5, mailboxId: m1.j.id, startOn: '2099-01-05', weekdaysOnly: true });
ok(byList.j.leads === 5 && sql(`select count(*) from campaign_leads cl join leads l on l.id=cl.lead_id where cl.campaign_id='${byList.j.id}' and l.source<>'Miami'`) === '0', 'campaign takes only the chosen list', byList.t);
ok((await call(admin, 'PATCH', '/api/campaigns', { id: byList.j.id, action: 'start' })).s === 200, 'start future campaign');
ok((await call(admin, 'POST', '/api/campaigns', { ...base, mailboxId: m1.j.id, timezone: 'Mars/Base' })).s === 422, 'bad time zone refused');
ok((await call(admin, 'GET', '/dashboard/campaigns/new')).t.includes('What they’ll get'), 'new campaign preview page');
console.log('waiting for worker...');
await new Promise((r) => setTimeout(r, 75000));
ok(sql("select count(*) from messages where direction='out' and status='dry_run'") === '1', 'worker sent exactly 1');
ok(sql(`select count(*) from campaign_leads where campaign_id='${byList.j.id}' and status='sent'`) === '0', 'nothing sent before the start date');
ok(sql("select extract(epoch from now()-ticked_at) < 60 from worker_state") === 't', 'scheduler heartbeat');
const dash = (await call(admin, 'GET', `/dashboard?c=${byList.j.id}`)).t;
ok(dash.includes('Next send window') && !dash.includes('checked in'), 'dashboard shows the next window');
ok((await call(admin, 'PATCH', '/api/campaigns', { id: byList.j.id, action: 'pause' })).s === 200 && (await call(admin, 'PATCH', '/api/campaigns', { id: byList.j.id, action: 'delete' })).s === 200, 'remove future campaign');
ok(sql("select count(*) from messages m join leads l on l.id=m.lead_id where m.template_key is not null and l.stage='Contacted' and l.status='sent' and l.last_activity_at is not null") === '1', 'contact updated after send, template recorded');
// adjustable gap, and a separate reply address
ok((await call(admin, 'PATCH', '/api/campaigns', { id: c.j.id, action: 'gap', gapMinutes: 7 })).s === 200 && sql("select gap_minutes||' '||round(extract(epoch from next_send_at - (select max(sent_at) from campaign_leads))/60) from campaigns") === '7 7', 'gap saved and next email re-timed');
ok((await call(admin, 'PATCH', '/api/campaigns', { id: c.j.id, action: 'gap', gapMinutes: 0 })).s === 422, 'zero gap refused');
ok((await call(admin, 'GET', '/dashboard')).t.includes('Next email in about'), 'dashboard shows when the next email is due');
ok((await call(admin, 'PATCH', '/api/campaigns', { id: c.j.id, action: 'gap', gapMinutes: '' })).s === 200 && sql('select gap_minutes is null from campaigns') === 't', 'gap back to automatic');
ok((await call(admin, 'PATCH', '/api/mailboxes', { id: m1.j.id, action: 'replyTo', replyTo: 'a@reply.mail.test' })).s === 200 && sql(`select reply_to from mailboxes where id='${m1.j.id}'`) === 'a@reply.mail.test', 'reply address saved');
ok((await call(admin, 'PATCH', '/api/campaigns', { id: c.j.id, action: 'pause' })).s === 200 && sql('select status from campaigns') === 'paused', 'pause');
const [leadId, email] = sql("select l.id, l.email from messages m join leads l on l.id=m.lead_id limit 1").split('|');
function hook(type, data) {
  const body = JSON.stringify({ type, created_at: new Date().toISOString(), data });
  const id = 'msg_' + crypto.randomUUID(), ts = String(Math.floor(Date.now() / 1000));
  const sig = 'v1,' + crypto.createHmac('sha256', Buffer.from(env.RESEND_WEBHOOK_SECRET.slice(6), 'base64')).update(`${id}.${ts}.${body}`).digest('base64');
  return call(null, 'POST', '/api/webhooks/resend', body, { 'svix-id': id, 'svix-timestamp': ts, 'svix-signature': sig, 'content-type': 'application/json' });
}
ok((await call(null, 'POST', '/api/webhooks/resend', '{}')).s === 400, 'unsigned webhook rejected');
const h = await hook('email.received', { email_id: 'in_1', from: `Bob <${email}>`, to: ['a@mail.test'], subject: 'Yes please' });
ok(h.s === 200 && sql(`select status from leads where id='${leadId}'`) === 'replied', 'reply marks lead replied', h.t);
ok((await call(mem, 'PATCH', '/api/inbox', { id: leadId, starred: true })).s === 404, 'member blocked: patch other thread');
ok((await call(mem, 'POST', '/api/inbox', { leadId, mode: 'forward', to: 'x@y.test', body: 'hi' })).s === 404, 'member blocked: forward other thread');
for (const mode of ['reply', 'note']) { const r = await call(admin, 'POST', '/api/inbox', { leadId, mode, body: 'Thanks' }); ok(r.s === 200, 'admin ' + mode, r.t); }
const f = await call(admin, 'POST', '/api/inbox', { leadId, mode: 'forward', to: 'x@y.test', body: 'see' });
ok(f.s === 200, 'admin forward', f.t);
for (const p of ['', '/inbox', '/contacts', '/templates', '/mailboxes', '/users', '/settings', '/campaigns/new']) ok((await call(admin, 'GET', '/dashboard' + p)).s === 200, 'admin page /dashboard' + p);
for (const p of ['', '/inbox']) ok((await call(mem, 'GET', '/dashboard' + p)).s === 200, 'member page /dashboard' + p);
ok((await call(mem, 'GET', '/dashboard/users')).s === 307, 'member blocked from team page');
ok((await call(null, 'GET', '/email/logo.png')).s === 200, 'email logo served');
// new emails written from the inbox
const neu = { mode: 'new', mailboxId: m1.j.id, to: 'New.Person@acme.test', subject: 'Hello there', body: 'First line\n\nSecond <b>line</b>' };
const n1 = await call(admin, 'POST', '/api/inbox', neu);
ok(n1.s === 200 && n1.j.dry, 'send new email to a new person', n1.t);
ok(sql("select status||'/'||stage||'/'||source from leads where email='new.person@acme.test'") === 'sent/Contacted/manual', 'new person became a contact');
ok(sql("select count(*) from messages where template_key='custom-design' and html like '%&lt;b&gt;%'") === '1', 'designed, with typed HTML escaped');
ok((await call(admin, 'POST', '/api/inbox', { ...neu, to: 'nope' })).s === 422, 'bad address refused');
ok((await call(mem, 'POST', '/api/inbox', neu)).s === 403, 'member cannot send from another mailbox');
ok((await call(mem, 'POST', '/api/inbox', { ...neu, mailboxId: m2.j.id, to: 'own@acme.test', design: false })).s === 200, 'member sends from own mailbox');
const thread = await call(admin, 'GET', '/dashboard/inbox?f=sent&t=' + n1.j.leadId);
ok(thread.s === 200 && thread.t.includes('mail-frame') && thread.t.includes('PromptSuite design'), 'thread shows the email and its template');
ok(!(await call(mem, 'GET', '/dashboard/inbox?f=sent&t=' + n1.j.leadId)).t.includes('new.person@acme.test'), 'member cannot open another mailbox thread');
ok((await call(admin, 'GET', '/dashboard/inbox?compose=' + n1.j.leadId)).t.includes('New email'), 'write email from a contact');
// contacts filters and details
for (const qs of ['?list=Miami', '?state=Texas&tier=A', '?issue=no_ssl,seo&status=new', '?q=glass&sort=recent', '?cat=Machine%20shop&page=2', '?id=' + n1.j.leadId]) {
  const r = await call(admin, 'GET', '/dashboard/contacts' + qs);
  ok(r.s === 200 && r.t.includes('Website problems'), 'contacts ' + qs);
}
// no contact without an email is ever imported
ok(sql('select count(*) from leads where email is null') === '0', 'no contacts without email');
const paged = await call(admin, 'GET', '/dashboard/contacts?size=25&page=3');
ok(paged.s === 200 && paged.t.includes('aria-current="page"'), 'contacts pagination');
// delete: admin only, ticked rows or everything matching the filters
const before = Number(sql('select count(*) from leads'));
const some = sql("select string_agg(id::text, ',') from (select id from leads order by name limit 2) x").split(',');
ok((await call(mem, 'DELETE', '/api/leads', { ids: some })).s === 403, 'member cannot delete');
const d1 = await call(admin, 'DELETE', '/api/leads', { ids: some });
ok(d1.j.deleted === 2 && Number(sql('select count(*) from leads')) === before - 2, 'delete selected', d1.t);
const miami = Number(sql("select count(*) from leads where source='Miami'"));
ok((await call(admin, 'DELETE', '/api/leads', { filter: { list: 'Miami' }, expect: 1 })).s === 409, 'delete-all refused when count differs');
const d2 = await call(admin, 'DELETE', '/api/leads', { filter: { list: 'Miami' }, expect: miami });
ok(d2.j.deleted === miami && sql("select count(*) from leads where source='Miami'") === '0', 'delete all matching a filter', d2.t);
ok((await call(admin, 'DELETE', '/api/leads', {})).s === 422 && Number(sql('select count(*) from leads')) === before - 2 - miami, 'empty delete request does nothing');
ok((await call(admin, 'GET', '/dashboard/templates')).s === 200, 'templates page');
// the button in the email: a confirmed click shows up as a reply in the inbox
const { createHmac } = await import('node:crypto');
const who = sql("select id from leads where status='new' order by name limit 1");
const token = `${who}.${createHmac('sha256', env.APP_SECRET).update(`interest:${who}`).digest('base64url')}`;
const inCount = () => sql(`select count(*) from messages where lead_id='${who}' and direction='in'`);
const land = await fetch(`${B}/interested/${token}`);
ok(land.status === 200 && (await land.text()).includes('Yes, send it to me') && inCount() === '0', 'opening the link records nothing');
const press = (t, note) => fetch(`${B}/api/interested`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: t, note }) });
ok((await press(`${who}.wrong`)).status === 400, 'forged interest link refused');
ok((await press(token, 'Call me Friday')).status === 200 && inCount() === '1' && sql(`select status||' '||unread from leads where id='${who}'`) === 'replied true', 'button press shows as unread reply');
await press(token); ok(inCount() === '1', 'second press is not duplicated');
ok((await fetch(`${B}/email/logo-spin-v2.gif`)).headers.get('content-type') === 'image/gif', 'animated logo served');
ok((await fetch(`${B}/PromptSuite-Portfolio.pdf`)).headers.get('content-type') === 'application/pdf', 'portfolio PDF served');
for (const t of ['no_website', 'no_ssl', 'not_responsive', 'seo', 'old_design']) ok((await fetch(`${B}/portfolio/${t}.pdf`)).headers.get('content-type') === 'application/pdf', `portfolio for ${t} served`);
// bounce safety stop: says why, and Resume really resumes
const g = (await call(admin, 'POST', '/api/campaigns', { ...base, name: 'Guard', maxLeads: 30, mailboxId: m1.j.id, startOn: '2000-01-01' })).j.id;
sql(`update campaign_leads set status='sent', sent_at=now() - interval '1 day' where campaign_id='${g}' and lead_id in (select lead_id from campaign_leads where campaign_id='${g}' limit 20)`);
sql(`update leads set status='bounced' where id in (select lead_id from campaign_leads where campaign_id='${g}' and status='sent' limit 2)`);
await call(admin, 'PATCH', '/api/campaigns', { id: g, action: 'start' });
await new Promise((r) => setTimeout(r, 20000));
ok(sql(`select status||' '||(pause_reason like '%2 of 20%') from campaigns where id='${g}'`) === 'paused true', 'bounce stop records the reason');
ok((await call(admin, 'GET', `/dashboard?c=${g}`)).t.includes('Stopped for safety'), 'dashboard says why it paused');
await call(admin, 'PATCH', '/api/campaigns', { id: g, action: 'resume' });
await new Promise((r) => setTimeout(r, 20000));
ok(sql(`select status||' '||(select count(*) from campaign_leads where campaign_id='${g}' and status='sent') from campaigns where id='${g}'`) === 'running 21', 'resume carries on sending');
ok((await call(admin, 'POST', '/api/auth/logout')).s === 200 && (await call(admin, 'GET', '/dashboard')).s === 307, 'logout');
console.log('failures:', fail);
process.exit(fail ? 1 : 0);
