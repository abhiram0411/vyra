// Exercise the deployed build's PKCE return, including a declined authorization.
// All responses are intercepted locally. No provider account or hosted records are used.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createHash, randomUUID } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
const origin = new URL(readFileSync('dist/sitemap.xml', 'utf8').match(/<loc>([^<]+)/)[1]).origin
const csp = readFileSync('dist/_headers', 'utf8').match(/Content-Security-Policy: (.*)/)[1]
const db = csp.match(/https:\/\/[a-z]+\.supabase\.co/)[0]
const browser = await chromium.launch({
  executablePath: existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined,
})
try {
  const page = await browser.newPage({ serviceWorkers: 'block', reducedMotion: 'reduce' })
  page.setDefaultTimeout(12500)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  let challenge = ''
  let verified = false
  let accept = false
  let read = false
  const id = randomUUID()
  const user = {
    id,
    email: 'pilot@example.invalid',
    role: 'authenticated',
    app_metadata: { provider: 'github' },
    user_metadata: {},
  }
  const profile = {
    id: randomUUID(),
    title: 'Test workspace',
    currency: 'INR',
    zone: 'Asia/Kolkata',
    units: 'kg',
    rev: 1,
  }
  await page.route('**/*', async (route) => {
    const req = route.request()
    const u = new URL(req.url())
    if (u.origin === origin) {
      const path = u.pathname === '/' || u.pathname.startsWith('/app') ? '/index.html' : u.pathname
      return route.fulfill({ path: 'dist' + path, headers: { 'Content-Security-Policy': csp } })
    }
    if (u.origin !== db) {
      errors.push('unexpected origin')
      return route.abort()
    }
    const headers = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    }
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    if (u.pathname === '/auth/v1/authorize') {
      const p = u.searchParams
      if (
        p.get('provider') !== 'github' ||
        p.get('redirect_to') !== origin + '/app' ||
        p.get('code_challenge_method') !== 's256'
      )
        errors.push('invalid OAuth parameters')
      challenge = p.get('code_challenge')
      return route.fulfill({
        contentType: 'text/html',
        body:
          '<script>location.replace(' +
          JSON.stringify(origin + '/app' + (accept ? '?code=local-test' : '?error=access_denied')) +
          ')</script>',
      })
    }
    if (u.pathname === '/auth/v1/token') {
      const body = req.postDataJSON()
      verified =
        body.auth_code === 'local-test' &&
        createHash('sha256').update(body.code_verifier).digest('base64url') === challenge
      const part = (data) => Buffer.from(JSON.stringify(data)).toString('base64url')
      const token = [
        part({ alg: 'HS256' }),
        part({ sub: id, exp: Math.floor(Date.now() / 1000) + 3600, role: 'authenticated' }),
        part('test'),
      ].join('.')
      return route.fulfill({
        json: {
          access_token: token,
          refresh_token: randomUUID(),
          token_type: 'bearer',
          expires_in: 3600,
          user,
        },
        headers,
      })
    }
    if (u.pathname === '/auth/v1/user') return route.fulfill({ json: user, headers })
    if (u.pathname === '/auth/v1/logout') return route.fulfill({ status: 204, headers })
    if (u.pathname === '/rest/v1/workspace') {
      read = true
      return route.fulfill({ json: [{ kind: 'profiles', data: profile }], headers })
    }
    if (u.pathname === '/rest/v1/media') return route.fulfill({ json: [], headers })
    errors.push(u.pathname)
    return route.abort()
  })
  const button = (name) => page.getByRole('button', { name, exact: true }).first()
  await page.goto(origin)
  await button('Sign in').click()
  await button('Continue with GitHub').click()
  await page.getByRole('alert').waitFor()
  assert(!read)
  accept = true
  await button('Continue with GitHub').click()
  await button('Sign out').waitFor()
  assert(verified && read)
  await button('Sign out').click()
  await button('Get started').waitFor()
  assert.equal(await page.getByRole('alert').count(), 0)
  assert.deepEqual(errors, [])
  console.log('Local GitHub callback test passed: decline, retry, S256, session, records, logout.')
} finally {
  await browser.close()
}
