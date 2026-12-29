const CACHE = "trilha-segura-offline-v1";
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
].map((path) => new URL(path, BASE).href);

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
  event.respondWith(
    caches.match(event.request).then((cached) => {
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
