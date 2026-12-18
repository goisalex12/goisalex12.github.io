// Muda a versão a cada atualização do treino para o celular baixar a nova.
const VERSION = "treino-alex-v11";
const FILES = ["./", "index.html", "manifest-v3.json", "icons/v3/icon-192.png", "icons/v3/icon-512.png", "icons/v3/maskable-512.png", "icons/v3/apple-touch-icon.png", "fonts/unbounded-latin-700-normal.woff2", "fonts/unbounded-latin-800-normal.woff2", "fonts/jetbrains-mono-latin-500-normal.woff2", "fonts/jetbrains-mono-latin-700-normal.woff2"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Página: tenta a rede primeiro (pega o treino novo) e cai no cache sem internet.
// Ícones e manifesto: cache primeiro.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req, { cache: "no-store" })
        .then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put("index.html", copy)); return res; })
        .catch(() => caches.match("index.html"))
    );
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
