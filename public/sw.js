/*
 * Floors NG service worker — what makes the installed app quick and keeps it
 * usable on a bad connection. Registered by components/site/PwaManager.tsx
 * (production builds only).
 *
 * Strategy, by request:
 *   pages (navigations)   network first; a copy of the last pages opened is
 *                         kept, and with no network the visitor gets that copy
 *                         or the /offline page
 *   /_next/static/*       cache first (file names carry a content hash)
 *   same-origin images,
 *   fonts, icons          stale-while-revalidate, capped
 *   everything else       not touched: API calls, the admin, account, cart,
 *                         checkout, RSC payloads, the visualizer's model files
 *
 * Bump VERSION to drop every cache on the next visit.
 */

const VERSION = "v1";
const STATIC_CACHE = `floorsng-static-${VERSION}`;
const PAGE_CACHE = `floorsng-pages-${VERSION}`;
const ASSET_CACHE = `floorsng-assets-${VERSION}`;
const OFFLINE_URL = "/offline";

const PRECACHE = [OFFLINE_URL, "/icons/icon-192.png"];
const PAGE_LIMIT = 30;
const ASSET_LIMIT = 150;

/** Never cached: private, transactional or very large. */
const BYPASS = [
  /^\/api\//,
  /^\/admin(\/|$)/,
  /^\/account(\/|$)/,
  /^\/cart(\/|$)/,
  /^\/checkout(\/|$)/,
  /^\/media\//,
  /^\/vendor\//,
  /^\/sw\.js$/,
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = [STATIC_CACHE, PAGE_CACHE, ASSET_CACHE];
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith("floorsng-") && !keep.includes(name))
          .map((name) => caches.delete(name)),
      );
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (BYPASS.some((pattern) => pattern.test(url.pathname))) return;

  // Client-side navigations fetch React Server Component payloads; Next.js
  // handles their failure itself (it falls back to a full page load).
  if (request.headers.get("RSC") || url.searchParams.has("_rsc")) return;

  if (request.mode === "navigate") {
    event.respondWith(page(event));
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  if (["image", "font"].includes(request.destination) || url.pathname.startsWith("/icons/")) {
    event.respondWith(staleWhileRevalidate(event, ASSET_CACHE, ASSET_LIMIT));
  }
});

async function page(event) {
  const { request } = event;
  try {
    const preloaded = await event.preloadResponse;
    const response = preloaded || (await fetch(request));
    if (response.ok && response.type === "basic") {
      const copy = response.clone();
      event.waitUntil(
        caches.open(PAGE_CACHE).then(async (cache) => {
          await cache.put(request, copy);
          await trim(cache, PAGE_LIMIT);
        }),
      );
    }
    return response;
  } catch {
    const cached = await caches.match(request, { ignoreSearch: false });
    return cached || (await caches.match(OFFLINE_URL)) || Response.error();
  }
}

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(cacheName);
    cache.put(request, response.clone());
  }
  return response;
}

async function staleWhileRevalidate(event, cacheName, limit) {
  const { request } = event;
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then(async (response) => {
      if (response.ok && response.type === "basic") {
        await cache.put(request, response.clone());
        await trim(cache, limit);
      }
      return response;
    })
    .catch(() => cached);

  if (cached) {
    event.waitUntil(network);
    return cached;
  }
  return (await network) || Response.error();
}

/** Oldest entries go first once a cache is over its limit. */
async function trim(cache, limit) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - limit; i++) await cache.delete(keys[i]);
}
