import { registerHooks } from 'node:module';
import { Resolver } from 'node:dns/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';

// Resolve the app's aliases and extensionless imports without starting Next.
registerHooks({
  resolve(name, context, next) {
    if (name.startsWith('@/')) name = new URL('../' + name.slice(2), import.meta.url).href;
    if (name.includes('/lib/') || name.startsWith('.')) {
      if (name.endsWith('/db')) name += '/index';
      if (!name.endsWith('.js')) name += '.js';
    }
    return next(name, context);
  },
});
const { runCampaign } = await import('../lib/send/engine.js');
const { domainProblem, DNS_UNKNOWN } = await import('../lib/send/domain.js');
const { auditPage, verifyAuditToken, verifyInterestToken, verifyUnsubToken } = await import('../lib/mail/unsub.js');
const { verifyRecipient } = await import('../lib/send/verify.js');
const { handleDelivery } = await import('../lib/send/inbound.js');
const { resend } = await import('../lib/mail/client.js');
const { SCHEMA } = await import('../lib/db/schema.js');

test('domain checks preserve implicit MX and tolerate DNS outages', async () => {
  const fail = code => async () => { throw Object.assign(new Error(), { code }); };
  const check = dns => domainProblem('lead@example.test', dns);
  assert.ok(await check({ resolveMx: fail('ENOTFOUND') }));
  assert.ok(await check({ resolveMx: async () => [{ exchange: '' }] }));
  assert.equal(await check({ resolveMx: fail('ETIMEOUT') }), DNS_UNKNOWN);
  assert.ok(await domainProblem('a..b@example.test', {}));
  assert.ok(await domainProblem('lead@-example.test', {}));
  const noMx = { resolveMx: fail('ENODATA'), resolve4: fail('ENODATA'), resolve6: fail('ENODATA') };
  assert.ok(await check(noMx));
  assert.equal(await check({ ...noMx, resolve6: async () => ['::1'] }), null);
});

test('continues after high bounce rates and pauses on provider quota', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(SCHEMA);
  globalThis.__psDb = Promise.resolve(db);
  process.env.APP_SECRET = 'test-secret-for-campaign';
  process.env.RESEND_API_KEY = 're_test';
  t.mock.method(Resolver.prototype, 'resolveMx', async domain =>
    [{ exchange: domain === 'dead.test' ? '.' : 'mx.example.test' }]);
  let error;
  let sent = 0;
  t.mock.method(resend().emails, 'send', async () => error ? { error } : { data: { id: String(++sent) } });
  await db.exec(`
    insert into mailboxes(address) values ('from@example.test');
    insert into campaigns(name,status,mailbox_id,timezone)
      select 'test','running',id,'UTC' from mailboxes;
    insert into leads(name,dedupe_key,email,score)
      select 'Company', i::text, i || case when i=1 then '@dead.test' else '@example.test' end, -i
      from generate_series(1,26) i;
    insert into campaign_leads(campaign_id,lead_id) select c.id,l.id from campaigns c cross join leads l;
  `);
  const [c] = (await db.query('select c.*, m.address, m.daily_limit mailbox_limit from campaigns c join mailboxes m on m.id=c.mailbox_id')).rows;
  const run = () => runCampaign(c, new Date('2026-01-01T12:00Z'));
  assert.equal(await run(), 'skipped');
  assert.equal(sent, 0);
  error = { name: 'validation_error', statusCode: 422, message: 'Recipient mailbox quota exceeded' };
  assert.equal(await run(), 'error');
  assert.equal((await db.query('select status from campaigns')).rows[0].status, 'running');
  error = null;
  for (let i=0; i<20; i++) assert.equal(await run(), 'sent');
  const { rows: messages } = await db.query('select lead_id,html,body_text from messages');
  for (const message of messages) {
    const link = auditPage(message.lead_id);
    assert.ok(message.html.includes('href="' + link + '"'));
    assert.ok(message.body_text.includes(link));
    const token = link.split('/').pop();
    assert.equal(verifyAuditToken(token), message.lead_id);
    assert.equal(verifyAuditToken(token + 'x'), null);
    assert.equal(verifyInterestToken(token), null);
    assert.equal(verifyUnsubToken(token), null);
  }
  const bounce = (email_id, type = 'Permanent') => handleDelivery('email.bounced', { email_id, bounce: { type } });
  await bounce('1');
  await bounce('2');
  await bounce('3', 'Transient');
  assert.equal((await db.query('select * from suppressions')).rows.length, 2);
  assert.equal(await run(), 'sent');
  await bounce('4');
  assert.equal(await run(), 'sent');
  assert.equal(sent, 22);
  assert.equal((await db.query('select status from campaigns')).rows[0].status, 'running');
  assert.equal((await db.query('select * from suppressions')).rows.length, 3);
  const http = t.mock.method(globalThis, 'fetch', async () => { throw new Error('Unexpected API call'); });
  const [lead] = (await db.query("select * from leads where email='25@example.test'")).rows;
  const check = await verifyRecipient(lead.id, lead.email, true);
  assert.equal(check.ok, true);
  assert.equal(check.mode, 'domain');
  assert.equal(await run(), 'sent');
  assert.equal(sent, 23);
  assert.equal(http.mock.callCount(), 0);
  error = { name: 'daily_quota_exceeded', statusCode: 429, message: 'Daily limit' };
  assert.equal(await run(), 'error');
  assert.match((await db.query('select pause_reason from campaigns')).rows[0].pause_reason, /sending limit/);
});
