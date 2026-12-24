import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { after } from 'node:test';
const root = new URL('..', import.meta.url);
export const uid = (n) => `00000000-0000-4000-8000-00000000000${n}`;
async function setUp() {
  const db = new PGlite();
  await db.exec(readFileSync(new URL('tests/shim.sql', root), 'utf8'));
  await db.exec(readFileSync(new URL('supabase/migrations/0001_twopad.sql', root), 'utf8'));
  for (let i = 1; i <= 5; i++) await db.query('insert into auth.users values ($1)', [uid(i)]);
  const dump = await db.dumpDataDir('none');
  await db.close();
  return dump;
}
const open = [];
after(() => Promise.all(open.map((d) => d.close())));
let base; // set up once per file, then copied for each test
export async function sqlBackend() {
  base ??= setUp();
  const db = new PGlite({ loadDataDir: await base });
  open.push(db);
  await db.waitReady;
  // Runs one statement exactly as the API would: as the caller's role, with the caller's id.
  const as = async (user, sql, params = []) => db.transaction(async (tx) => {
    await tx.query(`select set_config('request.uid', $1, true)`, [user ?? '']);
    await tx.exec(`set local role ${user ? 'authenticated' : 'anon'}`);
    return tx.query(sql, params);
  });
  const call = async (user, fn, args = {}) => {
    const keys = Object.keys(args);
    const vals = keys.map((k) => (args[k] !== null && typeof args[k] === 'object' && !Array.isArray(args[k]) ? JSON.stringify(args[k]) : args[k]));
    const r = await as(user, `select public.${fn}(${keys.map((k, i) => `${k} => $${i + 1}`).join(', ')}) as v`, vals);
    return r.rows[0].v === '' ? null : r.rows[0].v;
  };
  return { db, as, call };
}
export const fails = async (p) => { try { await p(); } catch (e) { return e.message; } return 'did not fail'; };
