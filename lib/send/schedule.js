// When a campaign is allowed to send, and how long it will take. No imports, so the worker, the pages and
// the browser all use exactly the same rules.

export const toMin = (hhmm) => { const [h, m] = String(hhmm).split(':').map(Number); return h * 60 + (m || 0); };

export function localNow(tz, d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(d).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) };
}

export const validTimezone = (tz) => { try { localNow(tz); return true; } catch { return false; } };

// Calendar maths on "YYYY-MM-DD" strings.
const day = (s) => new Date(`${s}T12:00:00Z`);
const addDays = (s, n) => { const d = day(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const isWeekend = (s) => [0, 6].includes(day(s).getUTCDay());
const sendDay = (s, { weekdaysOnly, startOn }) => !(weekdaysOnly && isWeekend(s)) && !(startOn && s < startOn);

// Campaign rows use database names; this is the shape the functions below expect.
export const rulesOf = (c) => ({
  timezone: c.timezone, windowStart: c.window_start, windowEnd: c.window_end, weekdaysOnly: !!c.weekdays_only, startOn: c.start_date || null,
});

export function canSend(r, d = new Date()) {
  const n = localNow(r.timezone, d);
  return sendDay(n.date, r) && n.minutes >= toMin(r.windowStart) && n.minutes < toMin(r.windowEnd);
}

// The next moment sending is allowed: { date, time } in the campaign's time zone, or null if that is now.
export function nextOpen(r, d = new Date()) {
  if (canSend(r, d)) return null;
  const n = localNow(r.timezone, d);
  let date = n.minutes < toMin(r.windowStart) ? n.date : addDays(n.date, 1);
  if (r.startOn && date < r.startOn) date = r.startOn;
  while (!sendDay(date, r)) date = addDays(date, 1);
  return { date, time: r.windowStart };
}

// How many emails a full day can carry with these settings.
export function perDay({ dailyLimit, mailboxLimit, gap, windowStart, windowEnd }) {
  const cap = Math.min(Number(dailyLimit) || 0, mailboxLimit || Infinity);
  if (!gap) return cap;
  return Math.min(cap, Math.ceil((toMin(windowEnd) - toMin(windowStart)) / Number(gap)));
}

// The sending days needed for `count` emails, starting from the next day sending is possible.
export function plan(count, rules, daily, d = new Date()) {
  if (!count || !daily || !(toMin(rules.windowStart) < toMin(rules.windowEnd))) return null;
  const open = nextOpen(rules, d);
  let date = open ? open.date : localNow(rules.timezone, d).date;
  const first = date;
  const days = Math.ceil(count / daily);
  for (let i = 1; i < days && i < 2000; i++) {
    do date = addDays(date, 1); while (!sendDay(date, rules));
  }
  return { days, first, last: date, startsNow: !open };
}

export const niceDate = (s) => day(s).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

export const TIMEZONES = [
  ['America/New_York', 'US Eastern'], ['America/Chicago', 'US Central'], ['America/Denver', 'US Mountain'],
  ['America/Phoenix', 'Arizona'], ['America/Los_Angeles', 'US Pacific'], ['Asia/Karachi', 'Pakistan (PKT)'], ['UTC', 'UTC'],
];

// Where a list's businesses are decides the clock used to send to them.
const ZONES = {
  'America/New_York': 'Connecticut,Delaware,Florida,Georgia,Indiana,Kentucky,Maine,Maryland,Massachusetts,Michigan,New Hampshire,New Jersey,New York,North Carolina,Ohio,Pennsylvania,Rhode Island,South Carolina,Vermont,Virginia,West Virginia',
  'America/Chicago': 'Alabama,Arkansas,Illinois,Iowa,Kansas,Louisiana,Minnesota,Mississippi,Missouri,Nebraska,North Dakota,Oklahoma,South Dakota,Tennessee,Texas,Wisconsin',
  'America/Denver': 'Colorado,Idaho,Montana,New Mexico,Utah,Wyoming',
  'America/Phoenix': 'Arizona',
  'America/Los_Angeles': 'California,Nevada,Oregon,Washington',
};
export const zoneForState = (state) => Object.keys(ZONES).find((z) => ZONES[z].split(',').includes(state)) || null;
