import assert from 'node:assert/strict'
import { test } from 'node:test'

const cases = [
  { github: true, email: false },
  { github: true, email: true },
  { github: false, email: true },
  { github: true, email: true, google: true },
  { github: true },
  null,
]

for (const [index, external] of cases.entries()) {
  test('provider settings ' + JSON.stringify(external), async (t) => {
    process.env.VITE_SUPABASE_URL = 'https://example.supabase.co'
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_fixture'
    t.mock.method(globalThis, 'fetch', async () => Response.json({ external }))
    const check = import('./check-providers.mjs?case=' + index)
    if (index === 1) await check
    else await assert.rejects(check, /Expected exactly GitHub and Email|Unexpected Auth/)
  })
}
