import { PGlite } from '@electric-sql/pglite'
import { test, expect } from 'vitest'
import { openDb } from '../server/db'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

test('encrypted offline copy restores test records, RLS and private media in a separate database', async () => {
  const source = await openDb()
  const user = crypto.randomUUID()
  const image = readFileSync('public/design/living-orb.webp')
  const hash = createHash('sha256').update(image).digest('hex')
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
    'encrypt',
    'decrypt',
  ])
  const params = { name: 'AES-GCM', iv: crypto.getRandomValues(new Uint8Array(12)) }
  const archive = await (async () => {
    try {
      await source.query("insert into auth.users values($1,'restore@example.invalid','')", [user])
      await source.query('insert into media values ($1,$2,$3)', [user, hash, image.length])
      await source.query('insert into vyra.images values ($1,$2,$3)', [user, hash, image])
      await source.query(
        "insert into notes(user_id,id,title,photo,rev,created,updated) values($1,gen_random_uuid(),'Restore check',$2,1,now(),now())",
        [user, hash],
      )
      return await crypto.subtle.encrypt(
        params,
        key,
        await (await source.dumpDataDir('gzip')).arrayBuffer(),
      )
    } finally {
      await source.close()
    }
  })()
  const data = await crypto.subtle.decrypt(params, key, archive)
  const restored = await PGlite.create({ loadDataDir: new Blob([data]) })
  try {
    const bytes = await restored.query<{ data: Uint8Array }>(
      'select data from vyra.images where user_id=$1',
      [user],
    )
    expect(createHash('sha256').update(bytes.rows[0].data).digest('hex')).toBe(hash)
    await restored.exec('set role authenticated')
    expect((await restored.query('select title from notes')).rows).toEqual([])
    await restored.query("select set_config('request.jwt.claim.sub',$1,false)", [user])
    expect((await restored.query('select title from notes')).rows).toEqual([{ title: 'Restore check' }])
  } finally {
    await restored.close()
  }
}, 60000)
