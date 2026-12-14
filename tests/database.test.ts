import { test, expect, beforeAll, afterAll } from 'vitest'
import { openDb } from '../server/db'
import type { PGlite } from '@electric-sql/pglite'
let db: PGlite
const a = crypto.randomUUID(),
  b = crypto.randomUUID(),
  wish = crypto.randomUUID()
beforeAll(async () => {
  db = await openDb()
  await db.query("insert into auth.users values ($1,'a',''),($2,'b','')", [a, b])
  await db.exec('set role authenticated')
}, 30000)
afterAll(async () => db?.close())
async function as(id: string) {
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id])
}
async function save(changes: object[], op = crypto.randomUUID()) {
  await db.query('select apply_changes($1,$2)', [op, JSON.stringify(changes)])
}
const purchase = [
  { kind: 'wishes', id: wish, title: 'Coat', status: 'Purchased', rev: 1 },
  {
    kind: 'transactions',
    id: crypto.randomUUID(),
    wish,
    title: 'Coat',
    currency: 'INR',
    amount: 5000,
    status: 'Expense',
    rev: 0,
  },
  { kind: 'inventory', id: crypto.randomUUID(), wish, title: 'Coat', quantity: 1, rev: 0 },
]
test('RLS, spoofed ownership, atomic purchase, retry, stale version and quotas', async () => {
  await as(a)
  await save([{ kind: 'wishes', id: wish, rev: 0, title: 'Coat', user_id: b, status: 'Saved' }])
  await as(b)
  expect((await db.query('select * from workspace')).rows).toHaveLength(0)
  await expect(save([purchase[1]])).rejects.toThrow()
  await expect(db.query('delete from wishes')).rejects.toThrow()
  await as(a)
  await expect(
    save([
      ...purchase,
      { kind: 'inventory', id: crypto.randomUUID(), title: 'bad', rev: 0, quantity: -1 },
    ]),
  ).rejects.toThrow()
  expect((await db.query('select * from workspace')).rows).toHaveLength(1)
  const op = crypto.randomUUID()
  await save(purchase, op)
  await save(purchase, op)
  expect((await db.query('select * from workspace')).rows).toHaveLength(3)
  await expect(save(purchase)).rejects.toThrow('Refresh')
  await expect(db.query("select reserve_media(repeat('a',64),1048577)")).rejects.toThrow()
  await db.exec('reset role; set role anon')
  await expect(db.query('select * from workspace')).rejects.toThrow()
  await expect(save(purchase)).rejects.toThrow()
}, 30000)
