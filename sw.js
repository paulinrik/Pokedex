const CACHE = 'pokedex-v17';
const ARQUIVOS = ['./', 'index.html', 'style.css?v=17', 'app.js?v=17', 'estatisticas.js?v=17', 'pokemon.js?v=17', 'evolucoes.js?v=17', 'data.js?v=17', 'tipos.js?v=17', 'exclusivos.js?v=17', 'locais.json?v=17', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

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
