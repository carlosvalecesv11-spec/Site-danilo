/* Painel Essenza — permite instalar como aplicativo e abrir mais rápido. */
const CACHE = "essenza-painel-v1";
const SHELL = [
  "./", "./index.html", "./painel.css", "./painel.js", "./manifest.webmanifest",
  "./icones/icone-192.png", "./icones/icone-512.png",
  "../js/config.js", "../js/products.js", "../js/store.js", "../js/art.js", "../js/assistant-data.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Rede primeiro (sempre a versão mais nova); sem internet, usa a cópia guardada.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request))
  );
});
