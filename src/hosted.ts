import { createClient } from '@supabase/supabase-js'
import type { Entry, Session } from './model'
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const client = url && key ? createClient(url, key, { auth: { flowType: 'pkce' } }) : null
function db() {
  if (!client) throw Error('Hosted sign-in is not configured yet.')
  return client
}
function check(error: { message: string } | null) {
  if (error) throw Error('Could not access your workspace. Check your connection and sign in again.')
}
async function session() {
  const { data, error } = await db().auth.getSession()
  check(error)
  return data.session
}
export async function read(): Promise<Session> {
  if (!client) return { user: null }
  const s = await session()
  if (!s) return { user: null }
  const [rows, files] = await Promise.all([
    db().from('workspace').select('kind,data').order('updated', { ascending: false }).limit(500),
    db().from('media').select('hash,bytes'),
  ])
  check(rows.error)
  check(files.error)
  return {
    user: { id: s.user.id, email: s.user.email || '' },
    records: (rows.data || []).map((r) => ({ ...r.data, kind: r.kind })),
    media: files.data || [],
  }
}
export async function oauth(provider: 'google' | 'github') {
  if (import.meta.env.VITE_SITE_URL && location.origin !== import.meta.env.VITE_SITE_URL)
    throw Error('Open the official site to sign in.')
  check(
    (await db().auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + '/app' } }))
      .error,
  )
}
async function account(action: string, hashes?: string[]) {
  if (import.meta.env.VITE_EDGE_ACCOUNT === 'true') {
    const { error } = await db().functions.invoke('vyra-account', { body: { action, hashes } })
    if (error) throw Error('Account operation failed. Sign in again and retry.')
    return
  }
  const res = await fetch('/api/account', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + (await session())?.access_token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ action, hashes }),
  })
  if (!res.ok) throw Error('Account operation failed. Sign in again and retry.')
}
export async function save(op: string, changes: Entry[], discard: string[]) {
  const { error } = await db().rpc('apply_changes', { op_id: op, changes })
  if (error)
    throw Error(
      error.code === 'P0001' ? error.message : 'Could not save. Check duplicate entries and links.',
    )
  if (discard.length) await account('discard', discard).catch(() => undefined)
}
export async function end(remove: boolean) {
  if (remove) await account('delete')
  check((await db().auth.signOut({ scope: 'local' })).error)
}
export async function upload(src: string) {
  const blob = await (await fetch(src)).blob()
  const hash = Array.from(
    new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())),
    (n) => n.toString(16).padStart(2, '0'),
  ).join('')
  const user = (await session())!.user
  check((await db().rpc('reserve_media', { key_hash: hash, size_bytes: blob.size })).error)
  const { error } = await db()
    .storage.from('photos')
    .upload(user.id + '/' + hash, blob, { contentType: 'image/webp', upsert: false })
  if (error && error.statusCode !== '409') check(error)
  return hash
}
export async function image(hash: string, signal?: AbortSignal): Promise<string> {
  const { data, error } = await db()
    .storage.from('photos')
    .download((await session())!.user.id + '/' + hash, {}, { signal })
  check(error)
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(data!)
  })
}
