// Network-first so updates always show; cache is the offline fallback.
const C = 'gainforge-v8';
const F = ['./', 'index.html', 'css/styles.css', 'js/icons.js', 'js/data.js', 'js/engine.js', 'js/recipes.js', 'js/figures.js', 'js/yoga.js', 'js/foods.js', 'js/mind.js', 'js/notify.js', 'js/app.js', 'icon.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
