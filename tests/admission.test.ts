import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { openDb } from '../server/db'

it('binds a private invitation to both the GitHub ID and email', async () => {
  const db = await openDb()
  try {
    await db.exec(`
      create table vyra.admission(email text primary key);
      alter table vyra.admission enable row level security;
      alter table auth.users add column raw_app_meta_data jsonb;
      alter table auth.users add column email_confirmed_at timestamptz;
      create table auth.identities(
        user_id uuid references auth.users, provider text, provider_id text, identity_data jsonb
      );
    `)
    await db.exec(readFileSync('supabase/migrations/004_github_admission.sql', 'utf8'))
    await db.exec(readFileSync('supabase/migrations/005_public_beta_control.sql', 'utf8'))
    await db.exec(readFileSync('supabase/migrations/007_member_sign_in.sql', 'utf8'))
    await db.exec("insert into vyra.admission values('pilot@example.invalid','12345')")
    const register = (provider: string, id: string | null, email = 'pilot@example.invalid') =>
      db.transaction(async (tx) => {
        const user = crypto.randomUUID()
        await tx.query(
          "insert into auth.users(id,email,password,raw_app_meta_data) values ($1,$2,'',$3)",
          [user, email, JSON.stringify({ provider })],
        )
        await tx.query('insert into auth.identities values ($1,$2,$3)', [user, provider, id])
      })
    await expect(register('email', '12345')).rejects.toThrow('Registration paused')
    await expect(register('google', '12345')).rejects.toThrow('Registration paused')
    await expect(register('apple', '12345')).rejects.toThrow('Registration paused')
    await expect(register('github', '12345', 'other@example.invalid')).rejects.toThrow(
      'Registration paused',
    )
    await expect(register('github', '22222')).rejects.toThrow('Registration paused')
    await expect(register('github', null)).rejects.toThrow('Registration paused')
    await register('github', '12345', 'Pilot@example.invalid')
    const link = (provider: string, email = 'pilot@example.invalid', verified = true) =>
      db.query(
        `insert into auth.identities
         select id, $1, 'linked-id', $2::jsonb from auth.users where email='Pilot@example.invalid'`,
        [provider, JSON.stringify({ email, email_verified: verified })],
      )
    await expect(link('google')).rejects.toThrow('Registration paused')
    await db.exec('update auth.users set email_confirmed_at=now()')
    await expect(link('google', undefined, false)).rejects.toThrow('Registration paused')
    await expect(link('apple', 'relay@privaterelay.appleid.com')).rejects.toThrow('Registration paused')
    await expect(link('facebook')).rejects.toThrow('Registration paused')
    await link('google')
    await link('apple')
    expect((await db.query('select provider from auth.identities')).rows).toHaveLength(3)
    expect((await db.query('select user_id from vyra.members')).rows).toHaveLength(1)
    await db.exec('update vyra.registration set public_open=true')
    await register('github', '22222', 'other@example.invalid')
    await expect(register('email', '33333', 'bad@example.invalid')).rejects.toThrow(
      'Registration paused',
    )
    await expect(register('github', 'bad', 'bad@example.invalid')).rejects.toThrow('Registration paused')
    await db.exec(`
      insert into auth.users(email,password,raw_app_meta_data)
      select 'capacity-' || n || '@example.invalid', '', '{"provider":"github"}'::jsonb
      from generate_series(1,48) n
    `)
    await expect(register('github', '33333', 'full@example.invalid')).rejects.toThrow(
      'Registration paused',
    )
    await db.exec('update vyra.registration set public_open=false')
    await db.exec("delete from auth.users where email like 'capacity-%'")
    await expect(register('github', '33333', 'closed@example.invalid')).rejects.toThrow(
      'Registration paused',
    )
    await db.exec('set role authenticated')
    await expect(db.query('select * from vyra.registration')).rejects.toThrow()
    await expect(db.query('select * from vyra.admission')).rejects.toThrow()
  } finally {
    await db.close()
  }
}, 30000)
