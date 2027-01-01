// The Postgres connection. On the server DATABASE_URL points at this site's own database.
// Without it, development and tests run a small Postgres inside Node and keep it in DATA_DIR.
import { mkdirSync } from 'node:fs';
import path from 'node:path';

export type Row = Record<string, never>;
export type Arg = string | number | boolean | null;
/** Runs one statement and gives back its rows. */
export type Query = (sql: string, ...args: Arg[]) => Promise<Row[]>;
export interface Db { query: Query; transaction<T>(work: (q: Query) => Promise<T>): Promise<T> }

export const dataDir = () => path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR || 'data');

async function server(connectionString: string): Promise<Db> {
  const { Pool } = await import('pg');
  const pool = new Pool({ connectionString, max: 6, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 5_000 });
  // Without a listener, a dropped idle connection would stop the whole site.
  pool.on('error', e => console.error('Database connection lost:', e.message));
  return {
    query: async (sql, ...args) => (await pool.query(sql, args)).rows,
    async transaction(work) {
      const c = await pool.connect();
      let broken: Error | undefined;
      try {
        await c.query('BEGIN');
        const out = await work(async (sql, ...args) => (await c.query(sql, args)).rows);
        await c.query('COMMIT');
        return out;
      } catch (e) {
        await c.query('ROLLBACK').catch((err: Error) => { broken = err; });
        throw e;
      } finally { c.release(broken); }
    }
  };
}

async function embedded(): Promise<Db> {
  const { PGlite } = await import('@electric-sql/pglite');
  const dir = path.join(dataDir(), 'pg');
  mkdirSync(dir, { recursive: true });
  const d = await PGlite.create(dir);
  return {
    query: async (sql, ...args) => (await d.query<Row>(sql, args)).rows,
    transaction: work => d.transaction(tx => work(async (sql, ...args) => (await tx.query<Row>(sql, args)).rows))
  };
}

export async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL?.trim();
  if (url) return server(url);
  if (process.env.NODE_ENV !== 'production') return embedded();
  throw new Error('Set DATABASE_URL. See .env.example.');
}
