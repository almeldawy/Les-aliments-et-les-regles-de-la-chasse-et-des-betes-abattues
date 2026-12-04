/* Service worker — lecture hors connexion (généré automatiquement) */
const VERSION = 'd5db1d1bb9';
const CACHE = 'atima-' + VERSION;
const FILES = [
"./",
"app.js",
"conclusion.html",
"index.html",
"introduction.html",
"manifest.webmanifest",
"partie1-chapitre1.html",
"partie1-chapitre2.html",
"partie2-chapitre2-mer.html",
"partie2-presentation.html",
"partie2-q1-cheval.html",
"partie2-q2-anes.html",
"partie2-q3-fauves.html",
"partie2-q4-q5-oiseaux-jallala.html",
"partie2-q6-q8.html",
"partie3-chasse-1.html",
"partie3-chasse-2.html",
"partie3-preambule.html",
"partie3-q2-conditions-1.html",
"partie3-q2-conditions-2.html",
"partie3-q2-tasmiya-q3-bienseances.html",
"partie3-q4-q7.html",
"partie3-q8-viandes-importees.html",
"partie4-bete-morte-1.html",
"partie4-bete-morte-2.html",
"partie4-necessite.html",
"partie4-porc-sang.html",
"preface.html",
"references.html",
"style.css",
"assets/icons/apple-touch-icon.png",
"assets/icons/favicon-32.png",
"assets/icons/icon-192.png",
"assets/icons/icon-512.png",
"assets/icons/icon-maskable-192.png",
"assets/icons/icon-maskable-512.png",
"fonts/amiri-arabic-400-normal.woff2",
"fonts/amiri-arabic-700-normal.woff2",
"fonts/amiri-latin-400-normal.woff2",
"fonts/amiri-latin-700-normal.woff2",
"fonts/amiri-latin-ext-400-normal.woff2",
"fonts/amiri-latin-ext-700-normal.woff2",
"fonts/amiri-quran-arabic-400-normal.woff2",
"fonts/amiri-quran-latin-400-normal.woff2",
"fonts/fonts.css",
"fonts/literata-latin-ext-opsz-italic.woff2",
"fonts/literata-latin-ext-opsz-normal.woff2",
"fonts/literata-latin-opsz-italic.woff2",
"fonts/literata-latin-opsz-normal.woff2",
"fonts/spectral-sc-latin-500-normal.woff2",
"fonts/spectral-sc-latin-600-normal.woff2",
"fonts/spectral-sc-latin-ext-500-normal.woff2",
"fonts/spectral-sc-latin-ext-600-normal.woff2"
];

async function notify(msg) {
  const list = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
  list.forEach(c => c.postMessage(msg));
}

// mise en cache fichier par fichier : un échec ne bloque pas le reste
async function precache() {
  const cache = await caches.open(CACHE);
  const total = FILES.length;
  let done = 0, failed = 0, i = 0;
  async function worker() {
    while (i < total) {
      const url = FILES[i++];
      try {
        const res = await fetch(new Request(url, { cache: 'reload' }));
        if (res.ok) await cache.put(url, res); else failed++;
      } catch (e) { failed++; }
      done++;
      notify({ type: 'sw-progress', done, total, failed });
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
  notify({ type: 'sw-progress', done, total, failed, complete: true });
}

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(precache());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('atima-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  if (!e.data || e.data.type !== 'sw-status' || !e.source) return;
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    let cached = 0;
    for (const url of FILES) if (await cache.match(url, { ignoreSearch: true })) cached++;
    e.source.postMessage({ type: 'sw-status', cached, total: FILES.length });
  })());
});

// cache d'abord, puis réseau ; hors ligne, une page inconnue renvoie vers l'accueil
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch (err) {
      if (req.mode === 'navigate') return Response.redirect(new URL('index.html', self.registration.scope).href, 302);
      return Response.error();
    }
  })());
});
