import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'
export async function openDb(path?: string) {
  const db = await PGlite.create(path)
  if (!(await db.query("select 1 from pg_namespace where nspname='vyra'")).rows.length) {
    await db.transaction(async (tx) => {
      for (const name of [
        'server/init.sql',
        'supabase/migrations/001_core.sql',
        'supabase/migrations/003_permissions.sql',
      ])
        await tx.exec(readFileSync(name, 'utf8'))
      await tx.exec(
        'create table vyra.images(user_id uuid,hash text, data bytea, primary key(user_id,hash), foreign key(user_id,hash) references media(user_id,hash) on delete cascade)',
      )
    })
  }
  return db
}
