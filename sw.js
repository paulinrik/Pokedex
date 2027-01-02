const CACHE = 'pokedex-v22';
const ARQUIVOS = ['./', 'index.html', 'style.css?v=22', 'app.js?v=22', 'i18n.js?v=22', 'estatisticas.js?v=22', 'pokemon.js?v=22', 'evolucoes.js?v=22', 'data.js?v=22', 'tipos.js?v=22', 'exclusivos.js?v=22', 'locais.json?v=22', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

// Imagens ficam num cache à parte, que não é apagado quando o app é atualizado
const IMAGENS = 'imagens-pokedex';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  const imagens = await caches.open(IMAGENS);
  for (const nome of await caches.keys()) {
    if (!nome.startsWith('pokedex-') || nome === CACHE) continue;
    const antigo = await caches.open(nome);
    for (const pedido of await antigo.keys())
      if (pedido.url.startsWith('https://raw.githubusercontent.com/PokeAPI/'))
        await imagens.put(pedido, await antigo.match(pedido));
    await caches.delete(nome);
  }
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const imagemExterna = e.request.url.startsWith('https://raw.githubusercontent.com/PokeAPI/');
  const guardar = r => {
    if (r.ok || r.type === 'opaque') {
      const copia = r.clone();
      caches.open(imagemExterna ? IMAGENS : CACHE).then(c => c.put(e.request, copia));
    }
    return r;
  };
  // Imagens: cache primeiro. Arquivos do app: rede primeiro, para receber atualizações.
  e.respondWith(imagemExterna
    ? caches.match(e.request).then(c => c || fetch(e.request).then(guardar))
    : fetch(e.request, { cache: 'no-cache' }).then(guardar).catch(() => caches.match(e.request)));
});
