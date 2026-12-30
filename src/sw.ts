/// <reference lib="webworker" />
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { app } from '../app.config'

declare let self: ServiceWorkerGlobalScope

// App shell: save the built files so the app opens offline
cleanupOutdatedCaches()
precacheAndRoute(self.__WB_MANIFEST)
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html'), { denylist: [/^\/api\//] }))

// Sent by the "Update now" button
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting()
})

// Share target: keep the shared images, then open the app to use them
registerRoute(
  ({ url }) => url.pathname === '/share-target',
  async ({ request }) => {
    const form = await request.formData()
    const files = form.getAll('photos').filter((f): f is File => f instanceof File).slice(0, 5)

    await caches.delete('shared-files')
    const cache = await caches.open('shared-files')
    await Promise.all(files.map((file, i) =>
      cache.put(`/shared/${i}`, new Response(file, { headers: { 'Content-Type': file.type } })),
    ))
    return Response.redirect('/', 303)
  },
  'POST',
)

self.addEventListener('push', (event) => {
  let data: { title?: string; body?: string; url?: string }
  try {
    data = event.data?.json() ?? {}
  } catch {
    data = { body: event.data?.text() }
  }

  event.waitUntil(self.registration.showNotification(data.title ?? app.name, {
    body: data.body,
    icon: '/icons/icon-192.png',
    data: { url: data.url ?? '/' },
  }))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = new URL(event.notification.data.url, self.location.origin)
  if (target.origin !== self.location.origin) return // only open our own pages

  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window' })
    const open = windows.find((w) => w.url === target.href)
    if (open) await open.focus()
    else await self.clients.openWindow(target.href)
  })())
})
