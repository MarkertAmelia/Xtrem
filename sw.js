// Xtrem : ouverture sans réseau. Version a1b1aa3c0b
const C = 'xtrem-a1b1aa3c0b';
const FILES = ['./', './index.html', './manifest.webmanifest', './manrope.woff2', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const page = r.mode === 'navigate';
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(page ? './index.html' : r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res.ok && !page) c.put(r, res.clone()); return res; }).catch(() => null);
    if (hit) return hit;
    return (await net) || new Response('Hors ligne', { status: 503 });
  }));
});
