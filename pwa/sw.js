// Repair Atlas service worker (installable build only). The build fills in the cache name (version +
// hash of the files) and the list of files to keep offline. The whole app is one HTML file, so the cache
// holds the complete simulator: after the first visit it opens with no network.
// A new deploy changes the hash, so this file changes, the browser installs the new worker, it takes
// over and the page offers to reload (src/main.js) — the open session is never reloaded by itself.
const CACHE = 'repair-atlas-__BUILD__';
const FILES = __FILES__;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('repair-atlas-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if(req.destination==="image" && new URL(req.url).origin==="https://guide-images.cdn.ifixit.com"){event.respondWith(caches.match(req).then(hit=>hit||fetch(req)));return;}
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // Explicit release links should open the published build even with an older offline copy.
    if (new URL(req.url).searchParams.has('v')) {
      event.respondWith(fetch(req, {cache:'no-cache'}).then(res => res.ok ? res : caches.match('./index.html').then(hit => hit || res)).catch(() => caches.match('./index.html')));
      return;
    }
    event.respondWith(caches.match('./index.html').then((hit) => hit || fetch(req)));
    return;
  }
  event.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
