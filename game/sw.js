// 巣をよけろ！：/game/ の中の、このゲームのファイルだけを預かる（ほかのフォルダ・ほかのゲームには手を出さない）。
// 通信できる時は新しい物を使い、できない時は預かった物で動く。記録（localStorage）には触らない。
const C = 'game-su-v2';
const F = ['./', './index.html', './logo-v2.webp', './g_title.webp', './g_ng.webp', './g_ok.webp', './g_bg.webp', './g_ladle.webp', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './icon-maskable-192.png', './icon-maskable-512.png'];
const OWN = new Set(F.map(f => new URL(f, location).pathname));
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(F))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('game-su-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !OWN.has(u.pathname)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
