/* Pitch Friends service worker — network-first for the app shell so iPhone
   updates reliably; cache-first for audio and icons. Offline fallback. */
const VERSION = 'pitch-friends-v8i';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './css/app.css',
  './css/app.css?v=8i',
  './css/pals.css',
  './css/pals.css?v=8i',
  './js/beat.js',
  './js/beat.js?v=8i',
  './css/anime.css',
  './css/anime.css?v=8i',
  './js/anime-art.js',
  './js/anime-art.js?v=8i',
  './css/movie.css',
  './css/movie.css?v=8i',
  './js/movie-art.js',
  './js/movie-art.js?v=8i',
  './css/pixel.css',
  './css/pixel.css?v=8i',
  './js/pixel-game.js',
  './js/pixel-game.js?v=8i',
  './css/songs.css',
  './css/songs.css?v=8i',
  './js/songs-data.js',
  './js/songs-data.js?v=8i',
  './js/musicbox.js',
  './js/musicbox.js?v=8i',
  './css/paint.css',
  './css/paint.css?v=8i',
  './js/paintsong.js',
  './js/paintsong.js?v=8i',
  './css/donkey.css',
  './css/donkey.css?v=8i',
  './js/donkeygo.js',
  './js/donkeygo.js?v=8i',
  './css/glass.css',
  './css/glass.css?v=8i',
  './js/glasschoir.js',
  './js/glasschoir.js?v=8i',
  './css/sundae.css',
  './css/sundae.css?v=8i',
  './js/sundae.js',
  './js/sundae.js?v=8i',
  './css/comets.css',
  './css/comets.css?v=8i',
  './js/comets.js',
  './js/comets.js?v=8i',
  './css/jazz.css',
  './css/jazz.css?v=8i',
  './css/twins.css',
  './css/twins.css?v=8i',
  './css/stars.css',
  './css/lily.css',
  './css/lily.css?v=8i',
  './css/jbox.css',
  './css/jbox.css?v=8i',
  './css/planet.css',
  './css/planet.css?v=8i',
  './css/stars.css?v=8i',
  './js/jazz-data.js',
  './js/jazz-data.js?v=8i',
  './js/jazzclub.js',
  './js/jazzclub.js?v=8i',
  './js/twineggs.js',
  './js/twineggs.js?v=8i',
  './js/starweavers.js',
  './js/lilyloop.js',
  './js/lilyloop.js?v=8i',
  './js/jazzbox-data.js',
  './js/jazzbox-data.js?v=8i',
  './js/jazzbox.js',
  './js/jazzbox.js?v=8i',
  './js/planetparade.js',
  './js/planetparade.js?v=8i',
  './css/firefly.css',
  './css/firefly.css?v=8i',
  './js/firefly.js',
  './js/firefly.js?v=8i',
  './css/marbles.css',
  './css/marbles.css?v=8i',
  './js/marbles.js',
  './js/marbles.js?v=8i',
  './css/swing.css',
  './css/swing.css?v=8i',
  './js/swinglights.js',
  './js/swinglights.js?v=8i',
  './css/ink.css',
  './css/ink.css?v=8i',
  './js/inksea.js',
  './js/inksea.js?v=8i',
  './css/dominoes.css',
  './css/dominoes.css?v=8i',
  './js/tippydominoes.js',
  './js/tippydominoes.js?v=8i',
  './css/coaster.css',
  './css/coaster.css?v=8i',
  './js/quiltcoaster.js',
  './js/quiltcoaster.js?v=8i',
  './css/coral.css',
  './css/coral.css?v=8i',
  './js/coralchorus.js',
  './js/coralchorus.js?v=8i',
  './css/choochoo.css',
  './css/choochoo.css?v=8i',
  './js/choochoo.js',
  './js/choochoo.js?v=8i',
  './css/kitefest.css',
  './css/kitefest.css?v=8i',
  './js/kitefestival.js',
  './js/kitefestival.js?v=8i',
  './css/nutcracker.css',
  './css/nutcracker.css?v=8i',
  './js/nutcrackerballet.js',
  './js/nutcrackerballet.js?v=8i',
  './css/claytower.css',
  './css/claytower.css?v=8i',
  './js/claytower.js',
  './js/claytower.js?v=8i',
  './css/swanlake.css',
  './css/swanlake.css?v=8i',
  './js/swanlake.js',
  './js/swanlake.js?v=8i',
  './css/rosewindow.css',
  './css/rosewindow.css?v=8i',
  './js/rosewindow.js',
  './js/rosewindow.js?v=8i',
  './css/echocavern.css',
  './css/echocavern.css?v=8i',
  './js/echocavern.js',
  './js/echocavern.js?v=8i',
  './css/lanternvoyage.css',
  './css/lanternvoyage.css?v=8i',
  './js/lanternvoyage.js',
  './js/lanternvoyage.js?v=8i',
  './css/meadowbook.css',
  './css/meadowbook.css?v=8i',
  './js/meadowbook.js',
  './js/meadowbook.js?v=8i',
  './css/tinkergears.css',
  './css/tinkergears.css?v=8i',
  './js/tinkergears.js',
  './js/tinkergears.js?v=8i',
  './js/starweavers.js?v=8i',
  './audio/songs/abc.m4a',
  './audio/songs/abc.mp3',
  './audio/songs/another.m4a',
  './audio/songs/another.mp3',
  './audio/songs/auclair.m4a',
  './audio/songs/auclair.mp3',
  './audio/songs/baabaa.m4a',
  './audio/songs/baabaa.mp3',
  './audio/songs/buns.m4a',
  './audio/songs/buns.mp3',
  './audio/songs/camptown.m4a',
  './audio/songs/camptown.mp3',
  './audio/songs/great-job.m4a',
  './audio/songs/great-job.mp3',
  './audio/songs/jingle.m4a',
  './audio/songs/jingle.mp3',
  './audio/songs/lightly.m4a',
  './audio/songs/lightly.mp3',
  './audio/songs/listen.m4a',
  './audio/songs/listen.mp3',
  './audio/songs/london.m4a',
  './audio/songs/london.mp3',
  './audio/songs/macdonald.m4a',
  './audio/songs/macdonald.mp3',
  './audio/songs/mary.m4a',
  './audio/songs/mary.mp3',
  './audio/songs/muffin.m4a',
  './audio/songs/muffin.mp3',
  './audio/songs/ode.m4a',
  './audio/songs/ode.mp3',
  './audio/songs/oldman.m4a',
  './audio/songs/oldman.mp3',
  './audio/songs/saints.m4a',
  './audio/songs/saints.mp3',
  './audio/songs/susanna.m4a',
  './audio/songs/susanna.mp3',
  './audio/songs/tap-tap.m4a',
  './audio/songs/tap-tap.mp3',
  './audio/songs/twinkle.m4a',
  './audio/songs/twinkle.mp3',
  './audio/songs/what-a-song.m4a',
  './audio/songs/what-a-song.mp3',
  './audio/songs/you-did-it.m4a',
  './audio/songs/you-did-it.mp3',
  './audio/songs/your-turn.m4a',
  './audio/songs/your-turn.mp3',
  './audio/paint/paint-a-song.m4a',
  './audio/paint/paint-a-song.mp3',
  './audio/paint/heres-your-song.m4a',
  './audio/paint/heres-your-song.mp3',
  './audio/paint/beautiful.m4a',
  './audio/paint/beautiful.mp3',
  './audio/paint/so-pretty.m4a',
  './audio/paint/so-pretty.mp3',
  './audio/paint/new-paper.m4a',
  './audio/paint/new-paper.mp3',
  './audio/paint/paint-more.m4a',
  './audio/paint/paint-more.mp3',
  './audio/donkey/spin-the-donkeys.m4a',
  './audio/donkey/spin-the-donkeys.mp3',
  './audio/donkey/hee-haw.m4a',
  './audio/donkey/hee-haw.mp3',
  './audio/donkey/whole-scale.m4a',
  './audio/donkey/whole-scale.mp3',
  './audio/donkey/wheee.m4a',
  './audio/donkey/wheee.mp3',
  './audio/donkey/going-up.m4a',
  './audio/donkey/going-up.mp3',
  './audio/donkey/going-down.m4a',
  './audio/donkey/going-down.mp3',
  './audio/glass/tap-the-glass.m4a',
  './audio/glass/tap-the-glass.mp3',
  './audio/glass/listen.m4a',
  './audio/glass/listen.mp3',
  './audio/glass/sunny-chord.m4a',
  './audio/glass/sunny-chord.mp3',
  './audio/glass/moon-chord.m4a',
  './audio/glass/moon-chord.mp3',
  './audio/glass/three-friends.m4a',
  './audio/glass/three-friends.mp3',
  './audio/sundae/tap-to-scoop.m4a',
  './audio/sundae/tap-to-scoop.mp3',
  './audio/sundae/order-up.m4a',
  './audio/sundae/order-up.mp3',
  './audio/sundae/yummy-chord.m4a',
  './audio/sundae/yummy-chord.mp3',
  './audio/sundae/eight-sundaes.m4a',
  './audio/sundae/eight-sundaes.mp3',
  './audio/comets/drop-a-star.m4a',
  './audio/comets/drop-a-star.mp3',
  './audio/comets/twinkle.m4a',
  './audio/comets/twinkle.mp3',
  './audio/comets/seven-stars.m4a',
  './audio/comets/seven-stars.mp3',
  './audio/jazz/tap-the-tune.m4a',
  './audio/jazz/tap-the-tune.mp3',
  './audio/jazz/now-chords.m4a',
  './audio/jazz/now-chords.mp3',
  './audio/jazz/together.m4a',
  './audio/jazz/together.mp3',
  './audio/jazz/band-time.m4a',
  './audio/jazz/band-time.mp3',
  './audio/twins/tap-an-egg.m4a',
  './audio/twins/tap-an-egg.mp3',
  './audio/twins/find-the-twin.m4a',
  './audio/twins/find-the-twin.mp3',
  './audio/twins/twins.m4a',
  './audio/twins/twins.mp3',
  './audio/twins/all-found.m4a',
  './audio/twins/all-found.mp3',
  './audio/stars/connect-the-stars.m4a',
  './audio/stars/connect-the-stars.mp3',
  './audio/stars/it-is-alive.m4a',
  './audio/stars/it-is-alive.mp3',
  './audio/stars/next-one.m4a',
  './audio/stars/next-one.mp3',
  './audio/jbox/pick-a-song.m4a',
  './audio/jbox/pick-a-song.mp3',
  './audio/jbox/draw-the-music.m4a',
  './audio/jbox/draw-the-music.mp3',
  './audio/jbox/so-pretty.m4a',
  './audio/jbox/so-pretty.mp3',
  './pixel/block.png', './pixel/block.png?v=8i',
  './pixel/bush.png', './pixel/bush.png?v=8i',
  './pixel/chars.png', './pixel/chars.png?v=8i',
  './pixel/clear.png', './pixel/clear.png?v=8i',
  './pixel/clouds.png', './pixel/clouds.png?v=8i',
  './pixel/coin.png', './pixel/coin.png?v=8i',
  './pixel/far.png', './pixel/far.png?v=8i',
  './pixel/great.png', './pixel/great.png?v=8i',
  './pixel/ground.png', './pixel/ground.png?v=8i',
  './pixel/hills.png', './pixel/hills.png?v=8i',
  './pixel/letters.png', './pixel/letters.png?v=8i',
  './pixel/minis.png', './pixel/minis.png?v=8i',
  './pixel/oneup.png', './pixel/oneup.png?v=8i',
  './pixel/sparkle.png', './pixel/sparkle.png?v=8i',
  './pixel/title.png', './pixel/title.png?v=8i',
  './pixel/torch.png', './pixel/torch.png?v=8i',
  './pixel/water.png', './pixel/water.png?v=8i',
  './pixel/yay.png', './pixel/yay.png?v=8i',
  './audio/movie/a-ask.m4a', './audio/movie/a-ask.mp3',
  './audio/movie/a-whale.m4a', './audio/movie/a-whale.mp3',
  './audio/movie/b-ask.m4a', './audio/movie/b-ask.mp3',
  './audio/movie/b-star.m4a', './audio/movie/b-star.mp3',
  './audio/movie/c-ask.m4a', './audio/movie/c-ask.mp3',
  './audio/movie/c-bear.m4a', './audio/movie/c-bear.mp3',
  './audio/movie/d-ask.m4a', './audio/movie/d-ask.mp3',
  './audio/movie/d-duck.m4a', './audio/movie/d-duck.mp3',
  './audio/movie/e-ask.m4a', './audio/movie/e-ask.mp3',
  './audio/movie/e-owl.m4a', './audio/movie/e-owl.mp3',
  './audio/movie/end-1.m4a', './audio/movie/end-1.mp3',
  './audio/movie/end-2.m4a', './audio/movie/end-2.mp3',
  './audio/movie/end-3.m4a', './audio/movie/end-3.mp3',
  './audio/movie/f-ask.m4a', './audio/movie/f-ask.mp3',
  './audio/movie/f-butterfly.m4a', './audio/movie/f-butterfly.mp3',
  './audio/movie/g-ask.m4a', './audio/movie/g-ask.mp3',
  './audio/movie/g-mouse.m4a', './audio/movie/g-mouse.mp3',
  './audio/movie/open-1.m4a', './audio/movie/open-1.mp3',
  './audio/movie/open-2.m4a', './audio/movie/open-2.mp3',
  './audio/cheers/yay.m4a', './audio/cheers/yay.mp3',
  './audio/cheers/hooray.m4a', './audio/cheers/hooray.mp3',
  './audio/cheers/bravo.m4a', './audio/cheers/bravo.mp3',
  './audio/cheers/well-done.m4a', './audio/cheers/well-done.mp3',
  './audio/cheers/wonderful.m4a', './audio/cheers/wonderful.mp3',
  './audio/cheers/hurrah.m4a', './audio/cheers/hurrah.mp3',
  './audio/cheers/all-together.m4a', './audio/cheers/all-together.mp3',
  './audio/cheers/the-end.m4a', './audio/cheers/the-end.mp3',
  './css/book.css',
  './css/book.css?v=8i',
  './js/book-art.js',
  './js/book-art.js?v=8i',
  './css/glow.css',
  './css/glow.css?v=8i',
  './js/glow-art.js',
  './js/glow-art.js?v=8i',
  './js/pals-art.js',
  './js/pals-art.js?v=8i',
  './js/app.js',
  './js/app.js?v=8i',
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
