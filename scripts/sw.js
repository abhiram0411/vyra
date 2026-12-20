// This allowlist contains public shell assets only. Never cache authenticated navigation or API responses.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(version).then((cache) => cache.addAll(files)))
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => /^(?:yourverse|vyra)-shell-/.test(key) && key !== version)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/'))
    return
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => (await caches.open(version)).match('/offline.html')),
    )
  } else if (!url.search && files.includes(url.pathname)) {
    event.respondWith(
      caches.open(version).then(async (cache) => (await cache.match(request)) || fetch(request)),
    )
  }
})
