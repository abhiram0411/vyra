// Smoke-test a production build with its real CSP, no external requests or user data.
import { preview } from 'vite'
import { chromium } from 'playwright'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
const csp = readFileSync('dist/_headers', 'utf8').match(/Content-Security-Policy: (.*)/)[1]
const server = await preview({
  preview: {
    host: '127.0.0.1',
    port: 4174,
    strictPort: true,
    headers: { 'Content-Security-Policy': csp },
  },
})
const browser = await chromium.launch({
  executablePath: existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined,
})
const origin = 'http://127.0.0.1:4174'
try {
  for (const width of [390, 1366]) {
    const context = await browser.newContext({
      viewport: { width, height: 850 },
      reducedMotion: 'reduce',
    })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.route('**/*', (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
    )
    await page.addInitScript(() => {
      window.lcp = 0
      window.cls = 0
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) window.lcp = e.startTime
      }).observe({ type: 'largest-contentful-paint', buffered: true })
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) if (!e.hadRecentInput) window.cls += e.value
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.goto(origin, { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Get started' }).first().waitFor()
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    const { files, scripts, cls, lcp } = await page.evaluate(async () => ({
      files: (
        await Promise.all(
          (await caches.keys()).map(async (k) =>
            (await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname),
          ),
        )
      ).flat(),
      scripts: performance
        .getEntriesByType('resource')
        .map((r) => new URL(r.name).pathname)
        .filter((n) => n.endsWith('.js')),
      cls: window.cls,
      lcp: window.lcp,
    }))
    assert(files.includes('/offline.html'))
    assert(files.every((f) => !f.includes('/api/') && !f.startsWith('/app') && !f.includes('/auth/')))
    assert(scripts.every((f) => !f.includes('OrbScene') && !f.includes('tesseract')))
    const total = scripts.reduce((n, s) => n + gzipSync(readFileSync('dist' + s)).length, 0)
    const scene = gzipSync(
      readFileSync('dist/assets/' + readdirSync('dist/assets').find((f) => f.startsWith('OrbScene'))),
    ).length
    console.log({
      width,
      initialJsGzip: total,
      sceneJsGzip: scene,
      cls,
      lcp: Math.round(lcp),
      publicAssets: files.length,
    })
    assert(total <= 250 * 1024 && scene <= 250 * 1024)
    assert.deepEqual(errors, [])
    await context.setOffline(true)
    await page.goto(origin + '/app/notes')
    await page.getByText('You’re offline', { exact: true }).waitFor({ timeout: 5000 })
    await context.close()
  }
} finally {
  await browser.close()
  await server.close()
}
