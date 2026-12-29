/* Last Lap : garde le jeu sur l'appareil. La page est demandée au réseau d'abord (pour recevoir les mises à jour), le reste sort de la réserve. */
const V = 'last-lap-fc4e1b95766c', BASE = ['./', 'manifest.webmanifest', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('last-lap-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const garde = async (q, r) => { if (r && r.ok && r.type === 'basic') { try { await (await caches.open(V)).put(q, r.clone()); } catch (e) { /* plus de place : on joue quand même */ } } return r; };
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (q.mode === 'navigate') { e.respondWith((async () => { const c = await caches.open(V), old = await c.match('./'); /* on revérifie toujours la page : le navigateur garderait sinon l'ancienne quelques minutes */ const net = fetch(q.url, { cache: 'no-cache' }).then(r => garde('./', r)); if (!old) return net; /* réseau absent ou trop lent : la copie de l'appareil */ return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 4000))]).then(r => r && r.ok ? r.clone() : old); })()); return; }
  e.respondWith(caches.open(V).then(c => c.match(q)).then(r => r || fetch(q).then(r => garde(q, r))));
});
