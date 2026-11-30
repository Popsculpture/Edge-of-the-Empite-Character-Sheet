/* Offline support for the installed app.

   The page is one HTML file plus the scripts, styles and icons it names, each
   addressed with a ?v= version. This worker keeps a copy of all of them so the
   app opens with no signal, without ever pinning anyone to an old release:

     the page      network first; the saved copy is used only when the network
                   fails or takes longer than PAGE_TIMEOUT_MS
     ?v= files     saved copy first, since a versioned address never changes
     other files   saved copy at once, refreshed in the background
     fonts         the same, so the display typeface survives offline

   The list of files to keep is read out of the page itself, so there is no
   second list to forget when index.html changes. Characters live in the
   browser's own storage and are not touched here. */

const CACHE = 'swrpg-v1';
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
async function saveFilesFor(html) {
  const cache = await caches.open(CACHE);
  const wanted = filesNamedIn(html);
  await Promise.all(wanted.map(async href => {
    if (!href.startsWith(self.location.origin)) return saveFontFiles(cache, href);
    if (await cache.match(href, { ignoreVary: true })) return;
    try {
      const res = await fetch(new Request(href, { cache: 'reload' }));
      if (storable(res)) await cache.put(href, res);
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
    await cache.put(PAGE, res);
    await saveFilesFor(html);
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
        await cache.put(PAGE, copy);
        await saveFilesFor(html);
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

// A file: the saved copy when there is one; versioned files never re-fetch.
async function serveFile(event, versioned) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(event.request, { ignoreVary: true });
  if (saved && versioned) return saved;
  const fresh = fetch(event.request).then(res => {
    if (storable(res)) {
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
