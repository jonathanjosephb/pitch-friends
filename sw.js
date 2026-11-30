/* Pitch Friends service worker — cache-first, offline after first load. No network calls from the app. */
const VERSION = 'pitch-friends-v4';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './css/app.css',
  './js/app.js',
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
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-48.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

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

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      // Navigation fallback for iOS standalone
      if (req.mode === 'navigate') {
        return caches.match('./index.html').then((page) => page || fetch(req));
      }
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(VERSION).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
