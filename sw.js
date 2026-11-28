/* PACE Snap service worker: makes the app work offline.

   RELEASING: after changing any cached file (or this one), run  node scripts/sw-version.mjs --write  and commit
   sw.js. VERSION is a hash of every SHELL file, and CI (node scripts/sw-version.mjs --check) fails if it is stale
   or if the app loads a file that SHELL does not list. Browsers only look for an update when the bytes of this
   file change. A new VERSION gets a new cache, so a release is downloaded whole, never mixed with files from the
   previous one.

   Update flow (see sw-register.js): a new worker installs in the background and then WAITS. The page tells the
   person a new version is ready. Only their click sends SKIP_WAITING, and that tab then reloads. Other open tabs
   are asked to reload, never reloaded for them. If nobody clicks, the new version takes over the next time every
   PACE Snap tab has been closed. Nothing switches code under a session that is being edited. */
const VERSION = '461608132398';
const PREFIX = 'pacesnap-shell-';       // only caches with this prefix are ever deleted (the origin is shared)
const CACHE = PREFIX + VERSION;
const SHELL = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'sw-register.js',
  'manifest.webmanifest',
  'vendor/jspdf.umd.min.js',
  'vendor/jspdf.plugin.autotable.min.js',
  'vendor/pdf-font.js',
  'fonts/barlow-condensed-latin-600-normal.woff2',
  'fonts/barlow-condensed-latin-700-normal.woff2',
  'fonts/barlow-condensed-latin-ext-600-normal.woff2',
  'fonts/barlow-condensed-latin-ext-700-normal.woff2',
  'fonts/ibm-plex-mono-latin-500-normal.woff2',
  'fonts/ibm-plex-mono-latin-ext-500-normal.woff2',
  'fonts/ibm-plex-sans-latin-400-normal.woff2',
  'fonts/ibm-plex-sans-latin-500-normal.woff2',
  'fonts/ibm-plex-sans-latin-600-normal.woff2',
  'fonts/ibm-plex-sans-latin-ext-400-normal.woff2',
  'fonts/ibm-plex-sans-latin-ext-500-normal.woff2',
  'fonts/ibm-plex-sans-latin-ext-600-normal.woff2',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-192.png',
  'icons/icon-maskable-512.png',
  'icons/icon.svg',
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      await Promise.all(SHELL.map(async path => {
        // cache: 'reload' skips the HTTP cache (GitHub Pages sends max-age=600), so a new release never
        // precaches a stale copy of a file from the previous one.
        const res = await fetch(new Request(path, { cache: 'reload' }));
        if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
        // A redirected response can't be used to answer a navigation, so store a clean copy.
        await cache.put(path, res.redirected ? new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers }) : res);
      }));
    } catch (err) {
      await caches.delete(CACHE);         // all or nothing: the current version keeps running
      throw err;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const scope = self.registration.scope;
  if (!url.href.startsWith(scope)) return;  // other origins and paths go to the network untouched
  const page = url.origin + url.pathname;
  const isShellPage = req.mode === 'navigate' && (page === scope || page === scope + 'index.html');
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = isShellPage ? await cache.match('./') : await cache.match(req);
    return hit || fetch(req);
  })());
});
