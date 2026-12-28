/* Dinheirado — service worker: app offline (stale-while-revalidate) */
const CACHE = 'dinheirado-v1.7.0';
const ASSETS = ['./', './index.html', './css/style.css', './js/app.js', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== 'dinheirado-share').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Compartilhar do app do banco (Android): recebe o PDF/OFX/texto e entrega ao app pelo cache temporário */
async function receberShare(req) {
  try {
    const fd = await req.formData(), c = await caches.open('dinheirado-share'), base = self.registration.scope;
    for (const k of await c.keys()) await c.delete(k);
    const txt = ['title', 'text', 'url'].map(k => fd.get(k)).filter(v => typeof v === 'string' && v).join('\n').slice(0, 20000);
    const meta = { txt, files: [], at: Date.now() };
    for (const f of fd.getAll('arquivo').filter(f => f && typeof f === 'object' && f.size && f.size <= 15 * 1024 * 1024).slice(0, 3)) {
      await c.put(new URL('__share/' + meta.files.length, base).href, new Response(f));
      meta.files.push({ name: String(f.name || 'extrato').slice(0, 80), type: String(f.type || '').slice(0, 60) });
    }
    await c.put(new URL('__share/meta', base).href, new Response(JSON.stringify(meta), { headers: { 'content-type': 'application/json' } }));
  } catch (err) { /* abre o app mesmo assim */ }
  return Response.redirect(new URL('./?compartilhado=1', self.registration.scope).href, 303);
}
self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method === 'POST' && url.origin === location.origin && url.searchParams.has('compartilhar')) return e.respondWith(receberShare(req));
  if (req.method !== 'GET' || url.origin !== location.origin || /\/(site|marketing)\//.test(url.pathname)) return; // site de apresentação fica fora do app
  const key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(key, { ignoreSearch: true });
    const net = fetch(req).then(res => { if (res.ok && res.type === 'basic') cache.put(key, res.clone()); return res; }).catch(() => cached);
    return cached || net;
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) return c.focus();
    return self.clients.openWindow('./#/inicio');
  }));
});
