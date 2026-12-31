/* iamjames service worker: offline shell, network-first so new versions show right away.
   To start a fresh cache, change "version" in version.json. That is the only place to edit. */
const CACHE_PREFIX = "iamjames-pwa-v";
let CACHE = CACHE_PREFIX + "tmp";
const CORE = [
  "./",
  "./index.html",
  "./projects.html",
  "./project.html",
  "./books.html",
  "./music.html",
  "./personal.html",
  "./contact.html",
  "./the-shaking-of-my-hands.html",
  "./styles.css",
  "./app.js",
  "./motion.js",
  "./book-reader.js",
  "./glb-viewer.js",
  "./data/books.js",
  "./manifest.json",
  "./favicon.ico",
  "./favicon-16x16.png",
  "./favicon-32x32.png",
  "./apple-touch-icon.png",
  "./android-chrome-192x192.png",
  "./android-chrome-512x512.png",
  "./maskable-192x192.png",
  "./maskable-512x512.png"
];
// Big media is left to the browser cache so the service worker cache stays small.
const SKIP = ["/videos/", "/book/", "/glb/", "/wood/", "/music/", "/albumicon/", "/shaking-of-my-hands-assets/", "/screenshot/"];

// Read the cache version from version.json so the name lives in one place.
function readCacheVersion() {
  return fetch("version.json", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => (data && data.version != null ? String(data.version).trim() : ""))
    .catch(() => "");
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    readCacheVersion()
      .then((v) => {
        CACHE = CACHE_PREFIX + (v || "0");
        return caches.open(CACHE).then((cache) => cache.addAll(CORE));
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) =>
          key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE ? caches.delete(key) : undefined
        )
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.headers.has("range")) return;
  if (SKIP.some((part) => url.pathname.includes(part))) return;

  const put = (response) => {
    if (response && response.ok && response.status === 200) {
      const copy = response.clone();
      caches.open(CACHE).then((cache) => cache.put(req, copy));
    }
    return response;
  };

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).then(put).catch(() =>
        caches.match(req).then((hit) => hit || caches.match(new URL("index.html", self.registration.scope).href))
      )
    );
    return;
  }

  event.respondWith(fetch(req).then(put).catch(() => caches.match(req)));
});
