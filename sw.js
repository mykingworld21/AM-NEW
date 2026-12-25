/* Keeps a copy of the page so it opens without internet. Always prefers the newest page when online. */
const CACHE = 'ampl-page-1', HOME = new URL('./', self.registration.scope).href, KEEP = ['./', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(KEEP.map(u => new Request(u, { cache: 'no-cache' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ampl-page-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
async function page() {
  const c = await caches.open(CACHE), stop = new AbortController(), t = setTimeout(() => stop.abort(), 6000);
  try { const r = await fetch(HOME, { cache: 'no-cache', signal: stop.signal }); if (!r.ok) throw 0; await c.put(HOME, r.clone()); return r; }
  catch (e) { return (await c.match(HOME)) || Response.error(); } finally { clearTimeout(t); }
}
self.addEventListener('fetch', e => {
  const u = e.request.url.split(/[?#]/)[0];
  if (e.request.mode === 'navigate' && (u === HOME || u === HOME + 'index.html')) e.respondWith(page());
  else if (u === HOME + 'icon-192.png' || u === HOME + 'manifest.webmanifest') e.respondWith(fetch(e.request).catch(() => caches.match(u)));
});
