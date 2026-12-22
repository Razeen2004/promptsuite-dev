// Creates the admin login, or resets the password of an existing account and makes it an admin.
//
//   On the server (Easypanel → web service → Console):   node scripts/seed.mjs
//   With Docker Compose:                                 docker compose exec web node scripts/seed.mjs
//   Local development (stop the dev server first):       node --env-file=.env.local scripts/seed.mjs
//
// It asks for the email and password; nothing is read from or written to any file.
import { randomBytes, scrypt as _scrypt } from 'node:crypto';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { promisify } from 'node:util';

const scrypt = promisify(_scrypt);

// Must match hashPassword() in lib/auth/password.js.
async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`;
}

function stop(message) {
  console.error(message);
  process.exit(1);
}

let hide = false;
const output = new Writable({ write(chunk, enc, cb) { if (!hide) process.stdout.write(chunk, enc); cb(); } });
const rl = createInterface({ input: process.stdin, output, terminal: !!process.stdin.isTTY });
rl.on('SIGINT', () => stop('\nCancelled.'));
const lines = rl[Symbol.asyncIterator]();

async function ask(label, { secret = false } = {}) {
  process.stdout.write(label);
  hide = secret;
  const { value, done } = await lines.next();
  hide = false;
  if (secret) process.stdout.write('\n');
  if (done) stop('\nNo input. Run this in an interactive terminal.');
  return value;
}

async function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) stop('DATABASE_URL is not set.');
  if (url.startsWith('pglite:')) {
    const { PGlite } = await import('@electric-sql/pglite');
    const db = new PGlite(url.slice('pglite://'.length));
    await db.waitReady;
    return { query: (t, p) => db.query(t, p), end: () => db.close() };
  }
  const { default: pg } = await import('pg');
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  return client;
}

const db = await connect().catch((e) => stop(`Could not connect to the database: ${e.message}`));
const table = await db.query("select to_regclass('public.users') as t");
if (!table.rows[0].t) stop('The tables do not exist yet. Open /login on the running app and try to sign in once, then run this again.');

const email = (await ask('Admin email: ')).trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) stop('That is not a valid email address.');

const existing = (await db.query('select id, name from users where lower(email) = $1', [email])).rows[0];
const name = (await ask(`Name [${existing?.name || 'Admin'}]: `)).trim() || existing?.name || 'Admin';

const password = await ask('Password (10 characters or more, hidden): ', { secret: true });
if (password.length < 10) stop('Use at least 10 characters.');
if (password.length > 200) stop('Password is too long.');
if ((await ask('Repeat password: ', { secret: true })) !== password) stop('The passwords do not match. Nothing was changed.');

const hash = await hashPassword(password);
if (existing) {
  await db.query("update users set name = $2, password_hash = $3, role = 'admin', active = true where id = $1", [existing.id, name, hash]);
  await db.query('delete from sessions where user_id = $1', [existing.id]); // sign out old sessions
  console.log(`Password updated. ${email} is an admin.`);
} else {
  await db.query("insert into users (email, name, password_hash, role) values ($1, $2, $3, 'admin')", [email, name, hash]);
  console.log(`Admin created: ${email}`);
}
rl.close();
await db.end();
