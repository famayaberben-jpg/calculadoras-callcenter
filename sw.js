const CACHE = 'calculadoras-cc-v2';
const FILES = [
  './', './index.html', './assets/style.css', './manifest.webmanifest',
  './vacaciones-art52/', './vacaciones-art52/index.html', './vacaciones-art52/calc.js',
  './it-callcenter/', './it-callcenter/index.html', './it-callcenter/core.js', './it-callcenter/ui.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
