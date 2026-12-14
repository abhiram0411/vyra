// Explicit single-browser edition. No authentication, server access or cloud data.
import { browserSession as flag } from './api'
import type { Entry, Session } from './model'

type Folder = { records: Entry[]; media: { hash: string; bytes: number }[] }

let prepared: { hash: string; src: string; bytes: number } | undefined
const unavailable = 'Browser storage unavailable. Allow site data or free up space, then retry.'

function transaction<T>(
  write: boolean,
  run: (store: IDBObjectStore, done: (result: T) => void) => void,
) {
  return new Promise<T>((resolve, reject) => {
    const open = indexedDB.open('vyra-device', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('personal')
    open.onerror = () => reject(Error(unavailable))
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction('personal', write ? 'readwrite' : 'readonly')
      let result: T
      tx.oncomplete = () => resolve(result)
      tx.onabort = () => reject(Error(unavailable))
      db.close()
      try {
        run(tx.objectStore('personal'), (v) => {
          result = v
        })
      } catch (error) {
        tx.abort()
        reject(error)
      }
    }
  })
}

function library<T>(write: boolean, run: (folder: Folder, store: IDBObjectStore) => T) {
  return transaction<T | Error>(write, (store, done) => {
    const read = store.get('library')
    read.onsuccess = () => {
      try {
        done(run(read.result ?? { records: [], media: [] }, store))
      } catch (e) {
        done(e instanceof Error ? e : Error(unavailable))
      }
    }
  }).then((v) => {
    if (v instanceof Error) throw v
    return v
  })
}
export async function openDevice() {
  await library(false, () => undefined)
  sessionStorage.setItem(flag, 'yes')
}
export async function read(): Promise<Session> {
  if (sessionStorage.getItem(flag) !== 'yes') return { user: null }
  return library(false, (folder) => ({
    ...folder,
    user: { id: 'device', email: 'Saved in this browser' },
  }))
}
export async function end(remove: boolean) {
  if (remove)
    await transaction<void>(true, (store, done) => {
      store.clear()
      done()
    })
  prepared = undefined
  sessionStorage.removeItem(flag)
}
export async function image(hash: string) {
  if (!/^[0-9a-f]{64}$/.test(hash)) throw Error('Invalid photo.')
  const src = await transaction<string>(false, (store, done) => {
    const get = store.get(hash)
    get.onsuccess = () => done(get.result)
  })
  if (!src) throw Error('Photo unavailable.')
  return src
}
export async function upload(src: string) {
  if (!src.startsWith('data:image/webp;base64,') || src.length > 1_400_000)
    throw Error('Choose a smaller WebP image.')
  const data = Uint8Array.from(atob(src.split(',')[1]), (c) => c.charCodeAt(0))
  if (data.length > 1048576) throw Error('Photo exceeds 1 MiB.')
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('')
  prepared = { hash, src, bytes: data.length }
  return hash
}
export async function save(changes: Entry[]) {
  const photo = prepared
  prepared = undefined
  await library(true, ({ records, media }, store) => {
    for (const row of changes) {
      const at = records.findIndex((r) => r.id === row.id && r.kind === row.kind)
      const prior = records[at]
      if ((prior?.rev ?? 0) !== row.rev) throw Error('This entry changed. Refresh and retry.')
      if (prior) records.splice(at, 1)
      if (row.remove) continue
      if (row.kind === 'profiles' && records.some((r) => r.kind === 'profiles'))
        throw Error('Workspace already created. Refresh and retry.')
      if (
        row.url &&
        ['wishes', 'discoveries'].includes(row.kind) &&
        records.some(
          (r) => r.kind === row.kind && r.url === row.url && (r.variant || '') === (row.variant || ''),
        )
      )
        throw Error('Already saved.')
      if (
        row.kind === 'budgets' &&
        records.some((r) => r.kind === 'budgets' && r.day === row.day && r.currency === row.currency)
      )
        throw Error('Edit your existing monthly budget.')
      const now = new Date().toISOString()
      records.unshift({ ...row, rev: row.rev + 1, created: prior?.created ?? now, updated: now })
    }
    if (records.length > 500) throw Error('This workspace holds up to 500 entries.')
    const ids = new Set(records.map((r) => r.id))
    const photos = new Set<string>()
    for (const r of records) {
      const links = [r.wish, r.template, ...(r.pieces ?? []), ...(r.items ?? []).map((i) => i.item)]
      if (links.some((id) => id && !ids.has(id))) throw Error('Remove the linked entry first.')
      if (r.photo) photos.add(r.photo)
    }
    const keep = media.filter((m) => photos.has(m.hash))
    const add = photo && photos.has(photo.hash) && !keep.some((m) => m.hash === photo.hash)
    if (photo && add) keep.push({ hash: photo.hash, bytes: photo.bytes })
    if (keep.length !== photos.size) throw Error('Reselect the missing photo.')
    if (keep.length > 100 || keep.reduce((n, m) => n + m.bytes, 0) > 10485760)
      throw Error('Photo limit reached. Remove photos and retry.')
    // No writes until the entire linked change is validated. IDB aborts on storage errors.
    for (const old of media) if (!photos.has(old.hash)) store.delete(old.hash)
    if (photo && add) store.put(photo.src, photo.hash)
    store.put({ records, media: keep }, 'library')
  })
}
