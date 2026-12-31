/* Fonctionnement hors ligne : réseau d'abord (pour les mises à jour), cache en secours. */
self.window = self;
importScripts('js/assets-manifest.js');
const CACHE = 'cppc-v6';
const L = (dir, a) => a.map(f => dir + encodeURIComponent(f));
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'css/animations.css',
  ...['data', 'assets-manifest', 'audio', 'rules', 'cards', 'characters', 'app', 'game', 'table'].map(n => `js/${n}.js`),
  ...['cards', 'characters', 'events'].map(n => `data/${n}.json`),
  'carte.mp3', 'quetes.txt', 'competences.txt', 
  ...['launch/accueil.webp', 'launch/titre.webp', 'launch/personnages.webp', 'launch/bouton-jouer.webp', 'launch/bouton-options.webp', 'characters/gobelin.webp', 'characters/seigneur.webp', 'characters/tete-gobelin.webp', 'characters/crane.webp', 'icons/parchemin.webp', 'icons/qr-code.png', 'backgrounds/salle-du-trone.webp', 'icons/icone-192.png'].map(f => 'assets/images/' + f),
  ...['Regular', 'Bold', 'BoldItalic'].map(n => `assets/fonts/CrimsonText-${n}.ttf`),
  ...L('IMAGES/', CPPC.MANIFEST.cartes), ...L('COINS/', CPPC.MANIFEST.jetons), ...L('trombines/', CPPC.MANIFEST.trombines || []), ...L('SONS/', CPPC.MANIFEST.sons || [])];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f))))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range') || !r.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true })));
});
