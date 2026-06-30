// ThreadCounty Service Worker — v3
// Strategy:
//   • Install  → precache shell (/, index.html, manifest.json, offline.html)
//   • Activate → purge old caches
//   • Fetch    → GET navigation/HTML: network-first w/ offline-page fallback
//               → GET same-origin JS/CSS/images: stale-while-revalidate (runtime cache)
//               → GET cross-origin API (Supabase, Gemini): network-only (never cache)
//               → non-GET: pass through

const CACHE_VERSION = "tc-v3";
const OFFLINE_URL = "/offline.html";

const PRECACHE_URLS = [
  "/",
  "/index.html",
  "/manifest.json",
  OFFLINE_URL,
];

// ─── Install ──────────────────────────────────────────────────────────────────
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) =>
      cache.addAll(PRECACHE_URLS).catch(() => {
        // Offline page might not exist yet — skip gracefully
      })
    )
  );
  // Don't skipWaiting here — let UpdateDetector handle it deliberately
});

// ─── Activate ─────────────────────────────────────────────────────────────────
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// ─── Fetch ────────────────────────────────────────────────────────────────────
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // 1. Non-GET → pass through (POST, PUT, DELETE, etc.)
  if (request.method !== "GET") return;

  // 2. Cross-origin API calls → network only, never cache
  if (
    url.hostname.includes("supabase.co") ||
    url.hostname.includes("googleapis.com") ||
    url.hostname.includes("generativelanguage.google") ||
    url.hostname.includes("emailjs.com")
  ) {
    return; // browser handles normally
  }

  // 3. Same-origin navigation (HTML pages) → network-first, offline fallback
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .catch(() =>
          caches.match(OFFLINE_URL).then(
            (r) => r || new Response("You are offline", { status: 503 })
          )
        )
    );
    return;
  }

  // 4. Same-origin static assets (JS, CSS, images, fonts) → stale-while-revalidate
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(CACHE_VERSION).then(async (cache) => {
        const cached = await cache.match(request);
        const networkFetch = fetch(request).then((response) => {
          if (response && response.status === 200) {
            cache.put(request, response.clone());
          }
          return response;
        }).catch(() => cached);

        // Return cached immediately; update in background
        return cached || networkFetch;
      })
    );
    return;
  }
});

// ─── Messages ─────────────────────────────────────────────────────────────────
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
