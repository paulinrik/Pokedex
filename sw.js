const CACHE = 'pokedex-v16';
const ARQUIVOS = ['./', 'index.html', 'style.css?v=16', 'app.js?v=16', 'estatisticas.js?v=16', 'pokemon.js?v=16', 'evolucoes.js?v=16', 'data.js?v=16', 'tipos.js?v=16', 'exclusivos.js?v=16', 'locais.json?v=16', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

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
