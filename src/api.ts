import type { Entry, Session } from './model'
export const local = import.meta.env.DEV && !import.meta.env.VITE_SUPABASE_URL
const hosted = () => import('./hosted')
async function request<T>(body?: object): Promise<T> {
  const res = await fetch(
    '/api/local',
    body
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      : { cache: 'no-store' },
  )
  if (!res.headers.get('content-type')?.includes('application/json'))
    throw Error('Server unavailable. Check your connection.')
  const data = await res.json()
  if (!res.ok) throw Error(data.error || 'Unable to complete this request.')
  return data
}
export const read = async (): Promise<Session> => (local ? request() : (await hosted()).read())
export async function auth(
  action: 'login' | 'signup' | 'github' | 'google',
  email?: string,
  password?: string,
) {
  if (local) await request({ action, email, password })
  else if (action === 'github' || action === 'google') await (await hosted()).oauth(action)
}
export async function save(changes: Entry[], discard: string[] = []) {
  const op = crypto.randomUUID()
  if (local) await request({ action: 'save', changes, op, discard })
  else await (await hosted()).save(op, changes, discard)
}
export async function end(password?: string) {
  if (local) await request({ action: password === undefined ? 'logout' : 'delete', password })
  else await (await hosted()).end(password !== undefined)
}
export async function upload(src: string) {
  return local
    ? (await request<{ hash: string }>({ action: 'upload', image: src.split(',')[1] })).hash
    : (await hosted()).upload(src)
}
export async function image(hash: string) {
  return local
    ? (await request<{ image: string }>({ action: 'image', hash })).image
    : (await hosted()).image(hash)
}
export function download(filename: string, data: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([data], { type: 'application/octet-stream' }))
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
