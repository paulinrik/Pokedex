const CACHE = 'pokedex-v1';
const ARQUIVOS = ['./', 'index.html', 'style.css', 'app.js', 'pokemon.js', 'data.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const imagemExterna = e.request.url.startsWith('https://raw.githubusercontent.com/PokeAPI/');
  const guardar = r => {
    if (r.ok || r.type === 'opaque') {
      const copia = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copia));
    }
    return r;
  };
  // Imagens: cache primeiro. Arquivos do app: rede primeiro, para receber atualizações.
  e.respondWith(imagemExterna
    ? caches.match(e.request).then(c => c || fetch(e.request).then(guardar))
    : fetch(e.request).then(guardar).catch(() => caches.match(e.request)));
});
