import { expect, it } from 'vitest'
import { recentOAuth, onRequest } from '../functions/api/account'
it('requires a recent OAuth event rather than a refreshed session', () => {
  const make = (method: string, time: number) =>
    'x.' + btoa(JSON.stringify({ amr: [{ method, timestamp: time }], iat: 900 })) + '.x'
  expect(recentOAuth(make('oauth', 700), 900000)).toBe(true)
  expect(recentOAuth(make('oauth', 500), 900000)).toBe(false)
  expect(recentOAuth(make('oauth', 901), 900000)).toBe(false)
  expect(recentOAuth(make('password', 899), 900000)).toBe(false)
  expect(recentOAuth('invalid')).toBe(false)
})
it('rejects cross-origin deletion, client-selected owners and missing secrets', async () => {
  const origin = 'https://example.test'
  async function post(data: object, source = origin) {
    const body = JSON.stringify(data)
    const request = new Request(origin + '/api/account', {
      method: 'POST',
      headers: {
        Origin: source,
        Authorization: 'Bearer test',
        'Content-Type': 'application/json',
        'Content-Length': String(body.length),
      },
      body,
    })
    return (await onRequest({ request, env: {} })).status
  }
  expect(await post({ action: 'delete' }, 'https://example.invalid')).toBe(403)
  expect(await post({ action: 'delete', id: crypto.randomUUID() })).toBe(400)
  expect(await post({ action: 'discard', hashes: ['../other'] })).toBe(400)
  expect(await post({ action: 'delete' })).toBe(503)
})

it('bounds requests without content-length and rejects invalid tokens before any account access', async () => {
  const origin = 'https://example.test'
  const submit = async (body: string, auth?: string) => {
    const request = new Request('https://project.example.invalid/functions/v1/yourverse-account', {
      method: 'POST',
      headers: {
        Origin: origin,
        'Content-Type': 'application/json',
        ...(auth ? { Authorization: auth } : {}),
      },
      body,
    })
    return (await onRequest({ request, env: { SITE_ORIGIN: origin } })).status
  }
  expect(await submit('{"action":"delete"}')).toBe(401)
  expect(await submit(' '.repeat(2050), 'Bearer sample')).toBe(413)
  expect(await submit('{"action":"discard","hashes":["wrong"]}', 'Bearer sample')).toBe(400)
  expect(await submit('{"action":"delete"}', 'Bearer sample')).toBe(503)
})
