import { readFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { expect, type APIRequestContext } from '@playwright/test'
import { account, test } from './helpers'

// Exercise the actual local server + PostgreSQL transaction boundary without browser state.
test('local sessions isolate records, reject stale writes and roll back partial changes', async ({
  request: owner,
  playwright,
  baseURL,
}) => {
  const other = await playwright.request.newContext({ baseURL })
  const endpoint = '/api/local'
  const post = (from: APIRequestContext, data: object) =>
    from.post(endpoint, { data, headers: { Origin: baseURL! } })
  const session = async (from: APIRequestContext) => {
    const response = await from.get(endpoint)
    expect(response.ok()).toBe(true)
    expect(response.headers()['cache-control']).toContain('no-store')
    return response.json()
  }
  const task = { kind: 'tasks', id: randomUUID(), title: 'Private errand', rev: 0 }
  const create = { action: 'save', op: randomUUID(), changes: [task] }
  const credentials = account()
  try {
    expect(await session(owner)).toEqual({ user: null })
    expect((await post(owner, create)).ok()).toBe(false)
    expect((await post(owner, { action: 'signup', ...credentials })).ok()).toBe(true)
    expect((await owner.post(endpoint, { data: create })).status()).toBe(403)
    expect((await post(owner, create)).ok()).toBe(true)
    expect((await post(owner, create)).ok()).toBe(true)
    const saved = await session(owner)
    expect(saved.records).toHaveLength(1)
    expect(saved.records[0]).toMatchObject({ ...task, rev: 1 })
    expect((await post(owner, { ...create, op: randomUUID() })).ok()).toBe(false)

    expect((await post(other, { action: 'signup', ...account() })).ok()).toBe(true)
    const remove = { action: 'save', op: randomUUID(), changes: [{ ...task, rev: 1, remove: true }] }
    expect((await post(other, remove)).ok()).toBe(false)
    expect((await session(other)).records).toEqual([])
    const invalid = { kind: 'inventory', id: randomUUID(), title: 'Tea', rev: 0, quantity: -1 }
    const update = { ...task, rev: 1, title: 'Updated errand' }
    expect((await post(owner, { action: 'save', op: randomUUID(), changes: [update, invalid] })).ok()).toBe(
      false,
    )
    expect((await session(owner)).records).toEqual(saved.records)
    expect((await post(owner, { action: 'delete', password: credentials.password })).ok()).toBe(true)
    expect(await session(owner)).toEqual({ user: null })
    expect((await post(owner, { action: 'login', ...credentials })).ok()).toBe(false)
    expect((await session(other)).records).toEqual([])
  } finally {
    await other.dispose()
  }
})

test('media stays private, deduplicates and clears with a linked purchase on account deletion', async ({
  request,
  playwright,
  baseURL,
}) => {
  const endpoint = '/api/local'
  const credentials = account()
  const headers = { Origin: baseURL! }
  const post = (data: object) => request.post(endpoint, { data, headers })
  const demo = await readFile('public/design/living-orb.webp')
  const upload = { action: 'upload', image: demo.toString('base64') }
  expect((await post(upload)).status()).toBe(401)
  expect((await post({ action: 'signup', ...credentials })).ok()).toBe(true)
  expect(
    (await post({ action: 'upload', image: Buffer.from('plain text').toString('base64') })).status(),
  ).toBe(400)
  const { hash } = await (await post(upload)).json()
  expect(hash).toMatch(/^[a-f0-9]{64}$/)
  expect((await post(upload)).ok()).toBe(true)
  const image = { action: 'image', hash }
  expect((await (await post(image)).json()).image).toBe('data:image/webp;base64,' + upload.image)
  const wish = randomUUID()
  const record = {
    kind: 'wishes',
    id: wish,
    title: 'Shirt',
    rev: 0,
    status: 'Purchased',
    currency: 'INR',
    photo: hash,
  }
  const purchase = {
    action: 'save',
    op: randomUUID(),
    changes: [
      record,
      {
        kind: 'transactions',
        id: randomUUID(),
        title: 'Shirt',
        rev: 0,
        wish,
        status: 'Expense',
        amount: 3300,
        currency: 'INR',
      },
      { kind: 'inventory', id: randomUUID(), title: 'Shirt', rev: 0, wish, quantity: 1, garment: 'Top' },
    ],
  }
  expect((await post(purchase)).ok()).toBe(true)
  expect((await (await request.get(endpoint)).json()).media).toEqual([{ hash, bytes: demo.length }])

  const other = await playwright.request.newContext({ baseURL, extraHTTPHeaders: headers })
  try {
    expect((await other.post(endpoint, { data: image })).status()).toBe(401)
    expect((await other.post(endpoint, { data: { action: 'signup', ...account() } })).ok()).toBe(true)
    expect((await other.post(endpoint, { data: image })).status()).toBe(404)
    expect((await other.post(endpoint, { data: { ...purchase, changes: [record] } })).status()).toBe(409)
    expect((await (await other.get(endpoint)).json()).media).toEqual([])
  } finally {
    await other.dispose()
  }
  expect((await post({ action: 'delete', password: credentials.password })).ok()).toBe(true)
  expect((await post(image)).status()).toBe(401)
  expect((await post({ action: 'signup', ...credentials })).ok()).toBe(true)
  expect(await (await request.get(endpoint)).json()).toMatchObject({ records: [], media: [] })
  expect((await post(image)).status()).toBe(404)
})

test('all private domains deny another account access to known record IDs', async ({
  request,
  playwright,
  baseURL,
}) => {
  const endpoint = '/api/local'
  const headers = { Origin: baseURL! }
  const other = await playwright.request.newContext({ baseURL })
  const inventory = randomUUID()
  const rows = [
    { kind: 'profiles', zone: 'Asia/Kolkata', currency: 'INR' },
    { kind: 'captures' },
    { kind: 'tasks' },
    { kind: 'events' },
    { kind: 'notes' },
    { kind: 'checklists', items: [{ text: 'Wallet' }] },
    { kind: 'workouts', sets: [], status: 'Planned' },
    { kind: 'foods', basis: 'Serving' },
    { kind: 'drinks', category: 'Water' },
    { kind: 'wishes', status: 'Saved' },
    { kind: 'transactions', amount: 10, currency: 'INR', status: 'Income' },
    { kind: 'budgets', amount: 500, currency: 'INR' },
    { kind: 'inventory', id: inventory, quantity: 1, garment: 'Top' },
    { kind: 'outfits', pieces: [inventory] },
    { kind: 'shows' },
    { kind: 'discoveries' },
  ].map((row) => ({ id: randomUUID(), title: row.kind, rev: 0, ...row }))
  const change = (from: APIRequestContext, changes: object[]) =>
    from.post(endpoint, { headers, data: { action: 'save', op: randomUUID(), changes } })
  try {
    for (const client of [request, other]) {
      const result = await client.post(endpoint, { headers, data: { action: 'signup', ...account() } })
      expect(result.ok()).toBe(true)
    }
    for (let i = 0; i < rows.length; i += 8) {
      expect((await change(request, rows.slice(i, i + 8))).ok()).toBe(true)
    }
    expect((await (await other.get(endpoint)).json()).records).toEqual([])
    for (const row of rows) {
      const result = await change(other, [{ ...row, title: 'Other user', rev: 1 }])
      expect(result.status(), row.kind).toBe(409)
    }
    const original = (await (await request.get(endpoint)).json()).records
    expect(original).toHaveLength(rows.length)
    expect(original).toEqual(
      expect.arrayContaining(
        rows.map((row) => expect.objectContaining({ id: row.id, rev: 1, title: row.title })),
      ),
    )
    expect((await (await other.get(endpoint)).json()).records).toEqual([])
  } finally {
    await other.dispose()
  }
})
