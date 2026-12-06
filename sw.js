// Offline support: app files are cached on install; fonts are bundled in the page. Pages open from cache after 3 s if the network hangs.
const VERSION = 'ma-v100-2026-12-06';
const AUDIO = 'mind-audio-v1';
const AUD = ["./audio/mind/awake.mp3", "./audio/mind/centering.mp3", "./audio/mind/count10.mp3", "./audio/mind/count100.mp3", "./audio/mind/count25.mp3", "./audio/mind/count5.mp3", "./audio/mind/count50.mp3", "./audio/mind/dreamset.mp3", "./audio/mind/golden.mp3", "./audio/mind/incubate.mp3", "./audio/mind/mirror.mp3", "./audio/mind/rehearsal.mp3", "./audio/mind/scenes.mp3", "./audio/mind/screen.mp3", "./audio/mind/short.mp3", "./audio/mind/sleep.mp3", "./audio/mind/tap.mp3", "./audio/mind/wild.mp3"];
const APP = ['./', './index.html', './desktop.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP)).then(() => self.skipWaiting())); caches.open(AUDIO).then(c => Promise.all(AUD.map(u => c.match(u).then(h => h || c.add(u).catch(() => {}))))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== AUDIO).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // network first for the page so updates arrive, cache as fallback when offline
    if (req.mode === 'navigate') {
      // network first so updates arrive, but give up after 3 s (blocked or slow networks) and open the cached app
      const net = fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(url.pathname.endsWith('desktop.html') ? './desktop.html' : './index.html', c)); } return r; });
      const cached = () => caches.match(url.pathname.endsWith('desktop.html') ? './desktop.html' : './index.html');
      e.respondWith(new Promise(res => { let done = false; const t = setTimeout(() => cached().then(c => { if (c && !done) { done = true; res(c); } }), 3000);
        net.then(r => { if (!done) { done = true; clearTimeout(t); res(r); } }).catch(() => cached().then(c => { if (!done) { done = true; clearTimeout(t); res(c || Response.error()); } })); }));
      return; }
    if (url.pathname.includes('/audio/')) { e.respondWith(caches.open(AUDIO).then(c => c.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; })))); return; }
    e.respondWith(caches.match(req).then(r => r || fetch(req)));
    return;
  }
  if (url.hostname.endsWith('googleapis.com') || url.hostname.endsWith('gstatic.com')) {
    e.respondWith(caches.open(VERSION + '-fonts').then(c => c.match(req).then(hit => hit || fetch(req).then(r => { c.put(req, r.clone()); return r; }))));
  }
});
