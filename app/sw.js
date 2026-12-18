// Only cache public app assets. No requests to Telegram are cached.
const cacheName = 'folderchat-shell-1'
const base = self.registration.scope
self.addEventListener('install', event => event.waitUntil(
  caches.open(cacheName).then(cache => cache.addAll(['./','./icon.png','./manifest.webmanifest']))
))
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(base)) return
  const path = request.url.slice(base.length)
  if (path && !/^(assets\/[\w.-]+|icon\.png|manifest\.webmanifest|index\.html)$/.test(path)) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    try {
      const response = await fetch(request)
      if (response.ok && response.type === 'basic') await cache.put(request,response.clone())
      return response
    } catch {
      return await cache.match(request) || Response.error()
    }
  })())
})
