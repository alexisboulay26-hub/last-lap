/* Last Lap : garde le jeu sur l'appareil. La page est demandée au réseau d'abord (pour recevoir les mises à jour), le reste sort de la réserve. */
const V = 'last-lap-e3752bd9e031', D = '?v=4da4db8d36', BASE = ['./', 'manifest.webmanifest', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
/* à la mise à jour, les circuits et les voix qui n'ont pas changé passent de l'ancienne réserve à la nouvelle : rien à télécharger de nouveau */
self.addEventListener('activate', e => { e.waitUntil((async () => { const n = await caches.open(V); for (const k of await caches.keys()) if (k.startsWith('last-lap-') && k !== V) { try { const o = await caches.open(k); for (const q of await o.keys()) if (D && q.url.endsWith(D) && !(await n.match(q))) { const r = await o.match(q); if (r) await n.put(q, r); } } catch (x) { /* plus de place : on rechargera */ } await caches.delete(k); } await self.clients.claim(); })()); });
const garde = async (q, r) => { if (r && r.ok && r.type === 'basic') { try { await (await caches.open(V)).put(q, r.clone()); } catch (e) { /* plus de place : on joue quand même */ } } return r; };
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (q.mode === 'navigate') { e.respondWith((async () => { const c = await caches.open(V), old = await c.match('./'); /* on revérifie toujours la page : le navigateur garderait sinon l'ancienne quelques minutes */ const net = fetch(q.url, { cache: 'no-cache' }).then(r => garde('./', r)); if (!old) return net; /* réseau absent ou trop lent : la copie de l'appareil */ return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 4000))]).then(r => r && r.ok ? r.clone() : old); })()); return; }
  /* pendant une mise à jour, une demande peut arriver avant la fin du transfert : on regarde aussi dans l'ancienne réserve avant d'aller au réseau */
  e.respondWith(caches.open(V).then(c => c.match(q)).then(r => r || (D && q.url.endsWith(D) ? caches.match(q).then(r => r && garde(q, r)) : null)).then(r => r || fetch(q).then(r => garde(q, r))));
});
