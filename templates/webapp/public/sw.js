// Offline app shell: precache the static files, serve them cache-first, update the cache in the background.
// This caches the SHELL only. Your data needs its own offline store, and cached data must always be labelled with
// its age (design language, "Honest about data age and sync").
// Bump CACHE when the list changes. Keep this list in sync with the files (test/templates.test.mjs checks it).
const CACHE = 'fx-{{APP_SLUG}}-v1';
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'src/main.js',
  'src/router.js',
  'src/routes.js',
  'src/data.js',
  'src/ui.js',
  'src/views/about.js',
  'src/views/calendar.js',
  'src/views/contact.js',
  'src/views/detail.js',
  'src/views/more.js',
  'src/views/not-found.js',
  'src/views/settings.js',
  'src/views/today.js',
  'design/css/design.css',
  'design/css/fonts.css',
  'design/css/tokens.css',
  'design/css/base.css',
  'design/css/components.css',
  'design/fonts/figtree_regular.ttf',
  'design/fonts/figtree_semibold.ttf',
  'design/fonts/figtree_bold.ttf',
  'design/icons/sprite.svg',
  'design/brand/app-mark.svg',
  'design/brand/app-icon-192.png',
  'design/brand/app-icon-512.png',
  'design/js/theme-init.js',
  'design/js/theme.js',
  'design/js/icon.js',
  'design/js/dom.js',
  'design/js/action.js',
  'design/js/announce.js',
  'design/js/haptics.js',
  'design/js/connectivity.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('fx-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  event.respondWith(
    caches.match(request).then((hit) => {
      const network = fetch(request)
        .then((res) => {
          if (res.ok) caches.open(CACHE).then((c) => c.put(request, res.clone()));
          return res;
        })
        .catch(() => hit);
      return hit ?? network;
    }),
  );
});
