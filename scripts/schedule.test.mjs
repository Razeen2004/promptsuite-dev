// Scheduling rules. Run: node --test scripts/schedule.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { canSend, nextOpen, perDay, plan, zoneForState, validTimezone } from '../lib/send/schedule.js';

const r = { timezone: 'America/Chicago', windowStart: '09:00', windowEnd: '17:00', weekdaysOnly: true, startOn: null };
const at = (iso) => new Date(iso);
// December 2026: the 22nd is a Tuesday, the 26th a Saturday. Chicago is UTC-6 then.

test('sends only inside the window, in the campaign time zone', () => {
  assert.equal(canSend(r, at('2026-12-22T14:59:00Z')), false); // 08:59
  assert.equal(canSend(r, at('2026-12-22T15:00:00Z')), true); // 09:00
  assert.equal(canSend(r, at('2026-12-22T22:59:00Z')), true); // 16:59
  assert.equal(canSend(r, at('2026-12-22T23:00:00Z')), false); // 17:00
});

test('follows daylight saving time', () => {
  assert.equal(canSend(r, at('2026-07-07T14:00:00Z')), true); // 09:00 in summer is UTC-5
  assert.equal(canSend({ ...r }, at('2026-12-22T14:00:00Z')), false); // 08:00 in winter
});

test('skips weekends and waits for the start date', () => {
  assert.equal(canSend(r, at('2026-12-26T18:00:00Z')), false);
  assert.equal(canSend({ ...r, weekdaysOnly: false }, at('2026-12-26T18:00:00Z')), true);
  assert.deepEqual(nextOpen(r, at('2026-12-25T23:30:00Z')), { date: '2026-12-28', time: '09:00' });
  assert.equal(canSend({ ...r, startOn: '2027-01-04' }, at('2026-12-22T16:00:00Z')), false);
  assert.deepEqual(nextOpen({ ...r, startOn: '2027-01-04' }, at('2026-12-22T16:00:00Z')), { date: '2027-01-04', time: '09:00' });
});

test('a long gap or a small mailbox lowers the daily number', () => {
  const base = { dailyLimit: 80, windowStart: '09:00', windowEnd: '17:00' };
  assert.equal(perDay(base), 80);
  assert.equal(perDay({ ...base, gap: 30 }), 16);
  assert.equal(perDay({ ...base, mailboxLimit: 25 }), 25);
});

test('estimates the last sending day', () => {
  assert.deepEqual(plan(200, r, 80, at('2026-12-24T16:00:00Z')), { days: 3, first: '2026-12-24', last: '2026-12-28', startsNow: true });
});

test('picks the clock from the state', () => {
  assert.equal(zoneForState('Texas'), 'America/Chicago');
  assert.equal(zoneForState('Florida'), 'America/New_York');
  assert.equal(zoneForState('Ontario'), null);
  assert.equal(validTimezone('Mars/Base'), false);
});
