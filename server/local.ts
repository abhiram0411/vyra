import { validImage } from './webp'
// Only imported by the development server. Production uses Supabase OAuth.
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { mkdirSync } from 'node:fs'
import { z } from 'zod'
import type { Connect, ViteDevServer } from 'vite'
import { openDb } from './db'
const derive = promisify(scrypt)
const hash = (data: string | Buffer) => createHash('sha256').update(data).digest('hex')
const secret = () => randomBytes(32).toString('hex')
async function matches(value: string, encoded: string) {
  const [salt, key] = encoded.split(':')
  return timingSafeEqual((await derive(value, salt, 64)) as Buffer, Buffer.from(key, 'hex'))
}
const credentials = z.object({ email: z.email().max(254), password: z.string().min(12).max(128) })
class Problem extends Error {
  code: number
  constructor(code: number, text: string) {
    super(text)
    this.code = code
  }
}
export function localServer(server: ViteDevServer['httpServer']): Connect.NextHandleFunction {
  mkdirSync('.local', { recursive: true, mode: 0o700 })
  const database = openDb(process.env.VYRA_DB || '.local/vyra')
  server?.once('close', () => {
    void database.then((db) => db.close())
  })
  let hits = 0,
    until = 0
  return async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    const send = (data: unknown) => res.end(JSON.stringify(data))
    try {
      const { origin, host } = req.headers
      const secure = req.headers['x-forwarded-proto'] === 'https' || origin?.startsWith('https:')
      const cookie = (token: string) =>
        res.setHeader(
          'Set-Cookie',
          'vyra_session=' +
            token +
            '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' +
            (token ? 43200 : 0) +
            (secure ? '; Secure' : ''),
        )
      if (req.method !== 'GET' && req.method !== 'POST') throw new Problem(405, 'Unsupported method')
      if (
        req.method === 'POST' &&
        (!origin ||
          !['http://' + host, 'https://' + host].includes(origin) ||
          req.headers['content-type']?.split(';')[0] !== 'application/json')
      )
        throw new Problem(403, 'Use the same site to sign in')
      let raw = ''
      req.setEncoding('utf8')
      for await (const part of req) {
        raw += part
        if (raw.length > 1450000) throw new Problem(413, 'Upload too large')
      }
      const data = JSON.parse(raw || '{}')
      const action = req.method === 'GET' ? 'read' : data.action
      const db = await database
      const token = hash(req.headers.cookie?.match(/(?:^|; *)vyra_session=([a-f0-9]{64})/)?.[1] || '')
      const [user] = (
        await db.query<{ id: string; email: string }>(
          'select id,email from auth.sessions s join auth.users u on u.id=s.user_id where s.token=$1 and expires>now()',
          [token],
        )
      ).rows
      if (action === 'signup' || action === 'login') {
        if (Date.now() > until) {
          hits = 0
          until = Date.now() + 60000
        }
        if (++hits > 45) throw new Problem(429, 'Too many attempts. Try again in a minute.')
        const input = credentials.parse(data),
          email = input.email.toLowerCase()
        const salt = secret(),
          password = input.password
        let id: string
        if (action === 'signup') {
          const encoded = salt + ':' + ((await derive(password, salt, 64)) as Buffer).toString('hex')
          id = (
            await db.query<{ id: string }>(
              'insert into auth.users(email,password) values ($1,$2) returning id',
              [email, encoded],
            )
          ).rows[0].id
        } else {
          const account = (
            await db.query<{ password: string; id: string }>(
              'select id,password from auth.users where email=$1',
              [email],
            )
          ).rows[0]
          if (!(await matches(password, account?.password || salt + ':' + '0'.repeat(128))) || !account)
            throw new Problem(401, 'Invalid email or password.')
          id = account.id
        }
        const key = secret()
        await db.query('delete from auth.sessions where expires<now() or token=$1', [token])
        await db.query('insert into auth.sessions(token,user_id) values($1,$2)', [hash(key), id])
        cookie(key)
        send({ user: { email, id } })
        return
      }
      if (action === 'logout') {
        await db.query('delete from auth.sessions where token=$1', [token])
        cookie('')
        send({ user: null })
        return
      }
      if (!user) {
        if (action === 'read') {
          send({ user: null })
          return
        }
        throw new Problem(401, 'Please sign in again.')
      }
      if (action === 'delete') {
        const account = (
          await db.query<{ password: string }>('select password from auth.users where id=$1', [user.id])
        ).rows[0]
        if (!(await matches(z.string().max(128).parse(data.password), account.password)))
          throw new Problem(403, 'Password incorrect')
        await db.query('delete from auth.users where id=$1', [user.id])
        cookie('')
        send({ user: null })
        return
      }
      const result = await db.transaction(async (tx) => {
        if (action === 'image') {
          const bytes = (
            await tx.query<{ data: Uint8Array }>(
              'select data from vyra.images where user_id=$1 and hash=$2',
              [user.id, data.hash],
            )
          ).rows[0]?.data
          if (!bytes) throw new Problem(404, 'Image unavailable')
          return { image: 'data:image/webp;base64,' + Buffer.from(bytes).toString('base64') }
        }
        await tx.query("select set_config('request.jwt.claim.sub',$1,true)", [user.id])
        await tx.exec('set local role authenticated')
        if (action === 'upload') {
          const bytes = Buffer.from(z.string().parse(data.image), 'base64')
          if (!validImage(bytes)) throw new Problem(400, 'Use an optimized WebP image')
          const digest = hash(bytes)
          await tx.query('select reserve_media($1,$2)', [digest, bytes.length])
          await tx.exec('reset role')
          await tx.query('insert into vyra.images values($1,$2,$3) on conflict do nothing', [
            user.id,
            digest,
            bytes,
          ])
          return { hash: digest }
        }
        if (action === 'save') {
          if (!Array.isArray(data.changes)) throw new Problem(400, 'Changes required')
          await tx.query('select apply_changes($1,$2::jsonb)', [
            z.uuid().parse(data.op),
            JSON.stringify(data.changes),
          ])
          await tx.exec('reset role')
          await tx.query(
            "delete from media m where user_id=$1 and not exists(select 1 from workspace w where w.user_id=m.user_id and w.data->>'photo'=m.hash) and hash=any($2::text[])",
            [user.id, data.discard || []],
          )
          return { ok: true }
        }
        if (action !== 'read') throw new Problem(400, 'Unknown action')
        const records = (
          await tx.query<{ kind: string; data: object }>(
            'select kind,data from workspace order by updated desc limit 500',
          )
        ).rows.map((r) => ({ ...r.data, kind: r.kind }))
        return { user, records, media: (await tx.query('select hash,bytes from media')).rows }
      })
      send(result)
    } catch (e) {
      const message = e instanceof Error ? e.message : ''
      const code = (e as { code?: string }).code
      const conflict = code === '23505' || code === '23503' || message.includes('Refresh')
      res.statusCode = e instanceof Problem ? e.code : conflict ? 409 : 400
      send({
        error:
          e instanceof Problem || code === 'P0001'
            ? message
            : conflict
              ? 'Already saved or linked to another record. Check your entries.'
              : 'Check the submitted values and try again.',
      })
    }
  }
}
