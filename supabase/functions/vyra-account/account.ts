import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

type Environment = { SITE_ORIGIN?: string; SUPABASE_URL?: string; SUPABASE_SECRET_KEY?: string }
const body = z.discriminatedUnion('action', [
  z.object({ action: z.literal('delete') }).strict(),
  z
    .object({
      action: z.literal('discard'),
      hashes: z
        .array(z.string().regex(/^[a-f0-9]{64}$/))
        .min(1)
        .max(8),
    })
    .strict(),
])
const reply = (status: number) =>
  new Response(null, { status, headers: { 'Cache-Control': 'private, no-store' } })

// Called only with a verified bearer token. Reauthentication is tied to the
// login event in this token's session, never to the refresh or expiry time.
export function recentOAuth(jwt: string, now = Date.now()) {
  try {
    const claims = JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return (
      Array.isArray(claims.amr) &&
      claims.amr.some(
        ({ method, timestamp }: { method: string; timestamp: number }) =>
          method === 'oauth' &&
          Number.isInteger(timestamp) &&
          now >= timestamp * 1000 &&
          now - timestamp * 1000 <= 300000,
      )
    )
  } catch {
    return false
  }
}
export async function onRequest({ request, env }: { request: Request; env: Environment }) {
  if (request.method !== 'POST') return reply(405)
  if (request.headers.get('Origin') !== (env.SITE_ORIGIN ?? new URL(request.url).origin))
    return reply(403)
  const auth = request.headers.get('Authorization')
  if (!auth?.startsWith('Bearer ')) return reply(401)
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return reply(415)
  const length = Number(request.headers.get('content-length'))
  if (length > 2048 || !request.body) return reply(413)
  const reader = request.body.getReader()
  const bytes = new Uint8Array(2048)
  let used = 0
  let json: unknown
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (used + value.length > bytes.length) {
        await reader.cancel()
        return reply(413)
      }
      bytes.set(value, used)
      used += value.length
    }
    json = JSON.parse(new TextDecoder().decode(bytes.subarray(0, used)))
  } catch {
    return reply(400)
  }
  const input = body.safeParse(json)
  if (!input.success) return reply(400)
  if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY) return reply(503)
  try {
    const admin = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    })
    const token = auth.slice(7)
    const {
      data: { user },
      error,
    } = await admin.auth.getUser(token)
    if (error || !user) return reply(401)
    const deleting = input.data.action === 'delete'
    if (deleting && !recentOAuth(token)) return reply(403)
    const files = await admin.from('media').select('hash').eq('user_id', user.id).limit(100)
    if (files.error) return reply(503)
    const requested = input.data.action === 'discard' ? input.data.hashes : null
    const hashes = files.data
      .map((r: { hash: string }) => r.hash)
      .filter((h) => !requested || requested.includes(h))
    if (!deleting && hashes.length) {
      // Remove the reservation first. FK constraints reject a photo still in use.
      const result = await admin.from('media').delete().eq('user_id', user.id).in('hash', hashes)
      if (result.error) return reply(409)
    }
    if (hashes.length) {
      const result = await admin.storage.from('photos').remove(hashes.map((h) => user.id + '/' + h))
      if (result.error) return reply(503)
    }
    if (deleting && (await admin.auth.admin.deleteUser(user.id)).error) return reply(503)
    return reply(204)
  } catch {
    return reply(503)
  }
}
