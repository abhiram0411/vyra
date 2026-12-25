import assert from 'node:assert/strict'
import { test } from 'node:test'

const base = { github: true, email: true }
const cases = [
  [base, [], true],
  [{ ...base, google: true }, ['google'], true],
  [{ ...base, apple: true }, ['apple'], true],
  [{ ...base, google: true, apple: true }, ['google', 'apple'], true],
  [{ ...base, email: false }, [], false],
  [{ ...base, github: false }, [], false],
  [{ ...base, google: true }, [], false],
  [{ ...base, apple: true }, ['google'], false],
  [base, ['apple'], false],
  [{ ...base, facebook: true }, [], false],
  [{ github: true }, [], false],
  [null, [], false],
]

for (const [index, external] of cases.entries()) {
  const [settings, enabled, valid] = external
  test('provider settings ' + JSON.stringify(settings) + ' flags ' + enabled, async (t) => {
    process.env.VITE_ENABLE_GOOGLE = String(enabled.includes('google'))
    process.env.VITE_ENABLE_APPLE = String(enabled.includes('apple'))
    process.env.VITE_SUPABASE_URL = 'https://example.supabase.co'
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_fixture'
    t.mock.method(globalThis, 'fetch', async () => Response.json({ external: settings }))
    const check = import('./check-providers.mjs?case=' + index)
    if (valid) await check
    else await assert.rejects(check, /Expected exactly|Unexpected Auth/)
  })
}
