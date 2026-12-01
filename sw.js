/* Offline support for the installed app.

   The page is one HTML file plus the scripts, styles and icons it names, each
   addressed with a ?v= version. This worker keeps a copy of all of them so the
   app opens with no signal, without ever pinning anyone to an old release:

     the page      network first; the saved copy is used only when the network
                   fails or takes longer than PAGE_TIMEOUT_MS
     ?v= files     saved copy first, since a versioned address never changes
                   (but see "A release in progress" below)
     other files   saved copy at once, refreshed in the background
     fonts         the same, so the display typeface survives offline

   The list of files to keep is read out of the page itself, so there is no
   second list to forget when index.html changes. Characters live in the
   browser's own storage and are not touched here.

   A release in progress: the site's file server ignores the ?v= part of an
   address, so for a few minutes after a release it can hand back the old
   app.js under the new app.js?v= address. Kept for good, that old file
   breaks the app on this device for good. Every file of one release carries
   that release's Last-Modified time, though, so a file older than the page
   that names it is one of those: it is not kept, and one already kept is
   fetched again. */

const CACHE = 'swrpg-v2';                       // v2: drops copies a release in progress may have spoiled
const SCOPE = self.registration.scope;          // e.g. https://playstarwarsrpg.com/
const PAGE = SCOPE;                             // the one page, saved under the scope address
const PAGE_TIMEOUT_MS = 4000;
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

// Every file index.html asks for: scripts, stylesheets, the manifest, icons
// and the font stylesheet. In-page links (#...) and bare origins are skipped.
function filesNamedIn(html) {
  const out = new Set();
  const re = /\b(?:src|href)="([^"#][^"]*)"/g;
  let m;
  while ((m = re.exec(html))) {
    let url;
    try { url = new URL(m[1], SCOPE); } catch (e) { continue; }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') continue;
    if (url.origin === self.location.origin) { if (url.href !== PAGE) out.add(url.href); }
    else if (FONT_HOSTS.includes(url.hostname) && url.pathname.length > 1) out.add(url.href);
  }
  return [...out];
}

function storable(res) { return res && (res.ok || res.type === 'opaque'); }
// When a response's file was released (0 when it does not say).
function released(res) { return (res && Date.parse(res.headers.get('last-modified') || '')) || 0; }
// A file from an older release than the page that names it.
function olderThan(res, pageAt) { return !!pageAt && !!released(res) && released(res) < pageAt; }

// The font stylesheet names the font files themselves. Save both, so the
// display typeface is already there the first time the app starts offline.
async function saveFontFiles(cache, cssHref) {
  try {
    let res = await cache.match(cssHref, { ignoreVary: true });
    if (!res || res.type === 'opaque') {          // opaque: saved, but unreadable
      res = await fetch(new Request(cssHref, { mode: 'cors' }));
      if (!res.ok) return;
      await cache.put(cssHref, res.clone());
    }
    const css = await res.text();
    const files = new Set();
    for (const m of css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)) files.add(m[1]);
    await Promise.all([...files].map(async href => {
      if (await cache.match(href, { ignoreVary: true })) return;
      try {
        const file = await fetch(new Request(href, { mode: 'cors' }));
        if (file.ok) await cache.put(href, file);
      } catch (e) { /* try again on the next visit */ }
    }));
  } catch (e) { /* no fonts offline: the page falls back to the system typeface */ }
}

// Save every file the page names, then drop older ?v= copies of those files.
// pageAt: when the page was released.
async function saveFilesFor(html, pageAt) {
  const cache = await caches.open(CACHE);
  const wanted = filesNamedIn(html);
  await Promise.all(wanted.map(async href => {
    if (!href.startsWith(self.location.origin)) return saveFontFiles(cache, href);
    if (await cache.match(href, { ignoreVary: true })) return;
    try {
      const res = await fetch(new Request(href, { cache: 'reload' }));
      if (storable(res) && !olderThan(res, pageAt)) await cache.put(href, res);
    } catch (e) { /* offline or blocked: try again on the next visit */ }
  }));
  const keep = new Set(wanted);
  const paths = new Set(wanted.filter(h => h.startsWith(self.location.origin)).map(h => new URL(h).pathname));
  for (const req of await cache.keys()) {
    const url = new URL(req.url);
    if (url.origin === self.location.origin && url.search && paths.has(url.pathname) && !keep.has(req.url)) {
      await cache.delete(req);
    }
  }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const res = await fetch(new Request(PAGE, { cache: 'reload' }));
    if (!res.ok) throw new Error('page unavailable');
    const html = await res.clone().text();
    const cache = await caches.open(CACHE);
    await cache.put(PAGE, res.clone());
    await saveFilesFor(html, released(res));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('swrpg-') && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

// The page: fresh from the network when it answers in time, else the saved copy.
async function servePage(event) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(PAGE);
  const fresh = fetch(event.request).then(res => {
    if (res.ok && (res.headers.get('content-type') || '').includes('text/html')) {
      const copy = res.clone();
      event.waitUntil((async () => {
        const html = await copy.clone().text();
        await cache.put(PAGE, copy.clone());
        await saveFilesFor(html, released(copy));
      })());
    }
    return res;
  });
  if (!saved) return fresh;
  fresh.catch(() => {});   // the saved copy answers if this fails
  const timeout = new Promise(resolve => setTimeout(() => resolve(null), PAGE_TIMEOUT_MS));
  try {
    const res = await Promise.race([fresh, timeout]);
    return (res && res.ok) ? res : saved;
  } catch (e) {
    return saved;
  }
}

// A file: the saved copy when there is one; versioned files never re-fetch,
// unless the saved one is older than the page (a release in progress).
async function serveFile(event, versioned) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(event.request, { ignoreVary: true });
  if (saved && versioned) {
    const pageAt = released(await cache.match(PAGE));
    if (!olderThan(saved, pageAt)) return saved;
    try {
      const res = await fetch(new Request(event.request.url, { cache: 'reload' }));
      if (res.ok) {
        if (!olderThan(res, pageAt)) event.waitUntil(cache.put(event.request, res.clone()).catch(() => {}));
        return res;
      }
    } catch (e) { /* offline: the saved copy is all there is */ }
    return saved;
  }
  const fresh = fetch(event.request).then(async res => {
    const pageAt = versioned ? released(await cache.match(PAGE)) : 0;
    if (storable(res) && !olderThan(res, pageAt)) {
      const copy = res.clone();
      event.waitUntil(cache.put(event.request, copy).catch(() => {}));
    }
    return res;
  });
  if (saved) { event.waitUntil(fresh.catch(() => {})); return saved; }
  return fresh;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  const sameOrigin = url.origin === self.location.origin;
  if (req.mode === 'navigate') {
    // Only the app's own page; anything else (an icon opened directly) goes
    // straight to the network.
    const path = url.href.split(/[?#]/)[0];
    if (sameOrigin && (path === PAGE || path === PAGE + 'index.html')) event.respondWith(servePage(event));
    return;
  }
  if (sameOrigin && url.href.startsWith(SCOPE)) event.respondWith(serveFile(event, url.searchParams.has('v')));
  else if (FONT_HOSTS.includes(url.hostname)) event.respondWith(serveFile(event, false));
});
