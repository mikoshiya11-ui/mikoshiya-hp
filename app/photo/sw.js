// 写真メモ：このフォルダ（/app/photo/）の中だけを預かる。通信できる時は新しい物を使い、できない時は預かった物で動く。
// 預かるのはページの部品だけ。写真や書き込んだ物は、どこにも残さない（このページは保存の仕組みを使わない）。
const C = 'photo-v4';
const F = ['./', './index.html', './logo-v2.webp', './manifest.webmanifest?v=2', './icon-head.webp?v=2', './icon-192.png?v=2', './icon-512.png?v=2', './apple-touch-icon.png?v=2', './icon-maskable-192.png?v=2', './icon-maskable-512.png?v=2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(F))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('photo-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith('/app/photo/')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
