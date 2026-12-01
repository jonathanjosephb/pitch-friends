/* Pitch Friends service worker — network-first for the app shell so iPhone
   updates reliably; cache-first for audio and icons. Offline fallback. */
const VERSION = 'pitch-friends-v6m';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './css/app.css',
  './css/app.css?v=6m',
  './js/app.js',
  './js/app.js?v=6m',
  './audio/notes.json',
  './audio/stages.json',
  './audio/C4.m4a', './audio/C4.mp3',
  './audio/Cs4.m4a', './audio/Cs4.mp3',
  './audio/D4.m4a', './audio/D4.mp3',
  './audio/Ds4.m4a', './audio/Ds4.mp3',
  './audio/E4.m4a', './audio/E4.mp3',
  './audio/F4.m4a', './audio/F4.mp3',
  './audio/Fs4.m4a', './audio/Fs4.mp3',
  './audio/G4.m4a', './audio/G4.mp3',
  './audio/Gs4.m4a', './audio/Gs4.mp3',
  './audio/A4.m4a', './audio/A4.mp3',
  './audio/As4.m4a', './audio/As4.mp3',
  './audio/B4.m4a', './audio/B4.mp3',
  './audio/C3.m4a', './audio/C3.mp3',
  './audio/voice/C4.m4a', './audio/voice/C4.mp3', './audio/voice/D4.m4a', './audio/voice/D4.mp3', './audio/voice/E4.m4a', './audio/voice/E4.mp3', './audio/voice/F4.m4a', './audio/voice/F4.mp3', './audio/voice/G4.m4a', './audio/voice/G4.mp3', './audio/voice/A4.m4a', './audio/voice/A4.mp3', './audio/voice/B4.m4a', './audio/voice/B4.mp3',
  './friends/C.png', './friends/C.webp',
  './friends/D.png', './friends/D.webp',
  './friends/E.png', './friends/E.webp',
  './friends/F.png', './friends/F.webp',
  './friends/G.png', './friends/G.webp',
  './friends/A.png', './friends/A.webp',
  './friends/B.png', './friends/B.webp',
  './friends/Db.png', './friends/Db.webp',
  './friends/Eb.png', './friends/Eb.webp',
  './friends/Gb.png', './friends/Gb.webp',
  './friends/Ab.png', './friends/Ab.webp',
  './friends/Bb.png', './friends/Bb.webp',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-48.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

function isShell(url) {
  const path = url.pathname;
  return (
    path.endsWith('/') ||
    path.endsWith('.html') ||
    path.endsWith('.js') ||
    path.endsWith('.css') ||
    path.endsWith('.json') ||
    path.endsWith('.webmanifest')
  );
}

function putInCache(req, res) {
  if (res && res.ok) {
    const copy = res.clone();
    caches.open(VERSION).then((cache) => cache.put(req, copy));
  }
}

function networkFirst(req) {
  return fetch(req).then((res) => {
    putInCache(req, res);
    return res;
  }).catch(() =>
    caches.match(req).then((cached) => {
      if (cached) return cached;
      const url = new URL(req.url);
      if (url.search) {
        url.search = '';
        return caches.match(url.href).then((plain) => {
          if (plain) return plain;
          if (req.mode === 'navigate') return caches.match('./index.html');
          return undefined;
        });
      }
      if (req.mode === 'navigate') return caches.match('./index.html');
      return undefined;
    })
  );
}

function cacheFirst(req) {
  return caches.match(req).then((cached) => {
    if (cached) return cached;
    return fetch(req).then((res) => {
      if (res && res.ok && res.type === 'basic') putInCache(req, res);
      return res;
    }).catch(() => {
      if (req.mode === 'navigate') return caches.match('./index.html');
      return undefined;
    });
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(isShell(url) ? networkFirst(req) : cacheFirst(req));
});
