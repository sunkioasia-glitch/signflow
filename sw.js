// Offline support: newest page when online, saved page when not.
const CACHE = "signflow-3";
const FILES = ["signflow.html", "manifest.webmanifest", "icon-180.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f)))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("signflow-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), name = u.pathname.split("/").pop();
  // Only this app's own files; Google Apps Script calls pass straight through
  if (e.request.method !== "GET" || u.origin !== location.origin || !FILES.includes(name)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(name, copy))); }
    return r;
  }).catch(() => caches.match(name).then(r => r || Response.error())));
});
