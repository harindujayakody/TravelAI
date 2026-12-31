import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

/** A throwaway Postgres with all migrations, and a small imitation of Supabase's sign-in. */
export async function testDb() {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key default gen_random_uuid(), email text);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    grant execute on function auth.uid to anon, authenticated;
    -- Supabase projects may open new tables by default, so the migrations must close them.
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;
  `);
  const folder = new URL('../migrations/', import.meta.url);
  for (const file of readdirSync(folder).sort()) await db.exec(readFileSync(new URL(file, folder), 'utf8'));

  /** Runs one query as a signed-in user, or as a visitor when uid is null. */
  async function as<T = Record<string, any>>(uid: string | null, sql: string, params: unknown[] = []): Promise<T[]> {
    return db.transaction(async (tx) => {
      await tx.query(`select set_config('test.uid', $1, true)`, [uid ?? '']);
      await tx.exec(`set local role ${uid ? 'authenticated' : 'anon'}`);
      return (await tx.query<T>(sql, params)).rows;
    });
  }
  async function addUser() {
    return (await db.query<{ id: string }>('insert into auth.users default values returning id')).rows[0].id;
  }
  return { db, as, addUser };
}
