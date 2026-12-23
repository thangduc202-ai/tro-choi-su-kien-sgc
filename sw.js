/* Bộ nhớ đệm offline – Trò chơi sự kiện SGC. Mở có mạng 1 lần, lần sau mở được khi mất mạng. */
const CACHE = 'sgcgame-d6e7fb7bc7';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sgcgame-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* có mạng: lấy bản mới nhất và cất lại; mất mạng: dùng bản đã cất */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req.url, {cache: 'no-cache', credentials: 'same-origin'}).then(res => {  /* luôn hỏi máy chủ bản mới, không dùng bản cũ trình duyệt giữ */
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
