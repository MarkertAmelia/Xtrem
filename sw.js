// Xtrem : ouverture sans réseau. Version 824f1e2c16
const C = 'xtrem-824f1e2c16';
const FILES = ['./', './index.html', './manifest.webmanifest', './manrope.woff2', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.enc') || u.pathname.endsWith('version.txt')) return;
  const page = r.mode === 'navigate';
  if (page) { e.respondWith(caches.open(C).then(async c => {
    const net = fetch(r, { cache: 'no-store' }).then(res => { if (!res.ok) return null; c.put('./index.html', res.clone()); return res; }).catch(() => null);
    const late = new Promise(ok => setTimeout(ok, 2500, null));
    return (await Promise.race([net, late])) || (await c.match('./index.html')) || (await net) || new Response('Hors ligne', { status: 503 });
  })); return; }
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(page ? './index.html' : r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res.ok && !page) c.put(r, res.clone()); return res; }).catch(() => null);
    if (hit) return hit;
    return (await net) || new Response('Hors ligne', { status: 503 });
  }));
});
