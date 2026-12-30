const CACHE = "trilha-segura-offline-v10";
const BASE = self.registration.scope;
const PRECACHE = [
  "",
  "prazos",
  "documentos",
  "admin",
  "offline-pack.json",
  "sources/guia-de-bolso-ssma.pdf",
  "sources/pg-sus-sus-006-pt.pdf",
  "sources/apr-exemplo-a.jpg",
  "trilha-segura-mark.svg",
  "favicon.svg",
  "favicon-32.png",
  "apple-touch-icon.png",
].map((path) => new URL(path, BASE).href);

function isLive(url) {
  return url.pathname.endsWith("/comunicados.json")
    || url.pathname.includes("/comunicados/")
    || url.pathname.endsWith("/api/comunicados")
    || url.pathname.endsWith("/sw.js")
    || url.pathname.endsWith(".html")
    || url.pathname.endsWith("/")
    || url.pathname.includes("/assets/")
    || url.pathname.endsWith(".js")
    || url.pathname.endsWith(".css");
}

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  event.respondWith(
    isLive(url)
      ? fetch(event.request)
          .then((response) => {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
            return response;
          })
          .catch(() => caches.match(event.request).then((cached) => cached || caches.match(BASE)))
      : caches.match(event.request).then((cached) => {
          const fetched = fetch(event.request)
            .then((response) => {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(event.request, copy));
              return response;
            })
            .catch(() => cached || caches.match(BASE));
          return cached || fetched;
        }),
  );
});
