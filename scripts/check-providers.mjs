// Explicit, read-only preflight for the private pilot. Never contact production in local CI.
import { loadEnv } from 'vite'
import { z } from 'zod'

const env = loadEnv('production', process.cwd())
const url = z.string().regex(/^https:\/\/[a-z0-9]+\.supabase\.co$/)
const key = z.string().regex(/^sb_publishable_[\w-]+$/)
if (
  !url.safeParse(env.VITE_SUPABASE_URL).success ||
  !key.safeParse(env.VITE_SUPABASE_PUBLISHABLE_KEY).success
)
  throw Error('Set the Supabase project origin and public publishable key for this release.')

const response = await fetch(env.VITE_SUPABASE_URL + '/auth/v1/settings', {
  headers: { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY },
  redirect: 'error',
  signal: AbortSignal.timeout(15000),
})
if (!response.ok) throw Error('Auth settings unavailable (HTTP ' + response.status + ')')
const result = z.object({ external: z.record(z.string(), z.boolean()) }).safeParse(await response.json())
if (!result.success) throw Error('Unexpected Auth settings response. Review before release.')
const providers = result.data.external
const expected = ['github', 'email']
if (env.VITE_ENABLE_GOOGLE === 'true') expected.push('google')
if (env.VITE_ENABLE_APPLE === 'true') expected.push('apple')
if (
  expected.some((name) => !providers[name]) ||
  Object.values(providers).filter(Boolean).length !== expected.length
)
  throw Error('Expected exactly ' + expected.join(', ') + '. Keep enrollment closed.')
console.log('Auth settings match ' + expected.join(', ') + '. Verify enrollment separately.')
