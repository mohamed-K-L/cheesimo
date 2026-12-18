/* Réseau d'abord pour l'application (elle se met à jour seule), copie locale sans réseau. */
const C = 'cheesimo';
const FILES = ['./', 'style.css', 'theme.js', 'app.js', 'coffre.js', 'icone.svg', 'icone-180.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(FILES))); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname === 'api.github.com' || u.pathname.startsWith('/api/')) return;
  const keep = (r) => { if (r.ok) { const k = r.clone(); caches.open(C).then((c) => c.put(e.request, k)); } return r; };
  if (u.origin === location.origin) {
    const late = new Promise((_, no) => setTimeout(no, 4000));
    const net = fetch(e.request, { cache: 'no-cache' }).then(keep);
    e.respondWith(Promise.race([net, late]).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || net)));
  } else if (u.hostname === 'unpkg.com' || u.hostname.endsWith('gstatic.com') || u.hostname === 'fonts.googleapis.com') {
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then(keep)));
  }
});
