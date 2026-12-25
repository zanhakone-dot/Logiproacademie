// Service worker : met le site et les cours en cache pour la lecture hors ligne.
const VERSION = 'cours-v43';
const SHELL = ["./", "index.html", "app.css", "app.js", "certificat.js", "chat.js", "config.js", "i18n.js", "legal.js", "vendor/supabase-2.119.2.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/logo-96.png", "icons/hero.jpg", "icons/connexion.jpg", "icons/cours/bases.svg", "icons/cours/distribution.svg", "icons/cours/stock.svg", "icons/cours/achats.svg", "icons/cours/moyens.svg", "icons/cours/flotte.svg", "icons/cours/projet.svg", "data/catalogue.json"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Réseau d'abord (contenu à jour), cache en secours (hors ligne). Les fichiers téléchargés sont mis en cache à la première ouverture.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // cache: 'no-cache' : on redemande toujours au serveur s'il y a une version plus récente (sinon le navigateur garde l'ancienne 10 minutes).
  e.respondWith(fetch(r.mode === 'navigate' ? r.url : r, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('index.html'))));
});
