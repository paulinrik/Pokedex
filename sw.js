const CACHE = 'pokedex-v13';
const ARQUIVOS = ['./', 'index.html', 'style.css?v=13', 'app.js?v=13', 'pokemon.js?v=13', 'evolucoes.js?v=13', 'data.js?v=13', 'tipos.js?v=13', 'exclusivos.js?v=13', 'locais.json?v=13', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(nomes => Promise.all(nomes.filter(n => n.startsWith('pokedex-') && n !== CACHE).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));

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
    : fetch(e.request, { cache: 'no-cache' }).then(guardar).catch(() => caches.match(e.request)));
});
