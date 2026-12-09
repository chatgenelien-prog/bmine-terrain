// B'Mine Terrain — service de cache de la visionneuse : la page et son manifeste sont gardés
// sur le téléphone pour fonctionner sans réseau. Seules ces pages sont mises en cache ; les
// fichiers de projet sont lus localement par la page et ne passent jamais par ici.
const CACHE = "bmine-terrain-V2-bêta-4.35";
const FICHIERS = ["./", "./index.html", "./manifest.webmanifest", "./icone-192.png", "./icone-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(n => Promise.all(n.filter(k => k.startsWith("bmine-terrain-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  // Réseau d'abord (nouvelle version), cache si hors ligne.
  e.respondWith(fetch(r).then(rep => {
    if (rep.ok){ const copie = rep.clone(); caches.open(CACHE).then(c => c.put(r, copie)); }
    return rep;
  }).catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || caches.match("./index.html"))));
});
