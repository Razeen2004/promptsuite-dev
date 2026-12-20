import { SCHEMA } from './schema';
import { hashPassword } from '@/lib/auth/password';

// One connection pool per server process (survives dev hot reloads).
const g = globalThis;

async function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');

  // Dev convenience: DATABASE_URL=pglite://./.data/pg runs a local embedded Postgres, no Docker needed.
  if (url.startsWith('pglite:')) {
    const mod = '@electric-sql/pglite';
    const { PGlite } = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ mod);
    const dir = url.slice('pglite://'.length);
    (await import('node:fs')).mkdirSync(dir, { recursive: true });
    const db = new PGlite(dir);
    await db.waitReady;
    return { query: (t, p) => db.query(t, p), exec: (t) => db.exec(t) };
  }

  const { default: pg } = await import('pg');
  const pool = new pg.Pool({ connectionString: url, max: 10 });
  return { query: (t, p) => pool.query(t, p), exec: (t) => pool.query(t) };
}

async function init() {
  const db = await connect();
  await db.exec(SCHEMA);
  await seedAdmin(db);
  return db;
}

// Creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD when there are no users yet.
async function seedAdmin(db) {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  const { rows } = await db.query('select count(*)::int as n from users');
  if (rows[0].n > 0) return;
  await db.query('insert into users (email, name, password_hash, role) values ($1,$2,$3,$4)', [
    email.trim(), process.env.ADMIN_NAME || 'Admin', await hashPassword(password), 'admin',
  ]);
  console.log(`[db] created admin user ${email}`);
}

export function getDb() {
  if (!g.__psDb) g.__psDb = init().catch((e) => { g.__psDb = null; throw e; });
  return g.__psDb;
}

export async function query(text, params) {
  const db = await getDb();
  return db.query(text, params);
}

export async function one(text, params) {
  const { rows } = await query(text, params);
  return rows[0] || null;
}
