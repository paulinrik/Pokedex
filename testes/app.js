// Testa o app num navegador em tamanho de celular: node testes/app.js
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const { chromium } = require('playwright');
const raiz = path.join(__dirname, '..');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };

const servidor = http.createServer((pedido, resposta) => {
  const nome = decodeURIComponent(pedido.url.split('?')[0]);
  const arquivo = path.join(raiz, nome === '/' ? 'index.html' : path.normalize(nome));
  fs.readFile(arquivo, (erro, dados) => {
    resposta.writeHead(erro ? 404 : 200, { 'Content-Type': TIPOS[path.extname(arquivo)] || 'application/octet-stream' });
    resposta.end(erro ? '' : dados);
  });
});

const testes = {
  async 'marcar, desfazer e contar'(p) {
    await p.click('#lista .card >> nth=0');
    assert.equal(await p.textContent('#n-capturados'), '1');
    await p.click('#desfazer button');
    assert.equal(await p.textContent('#n-capturados'), '0');
  },
  async 'exclusivos e lista única por jogo'(p) {
    const tem = nome => p.locator('#lista span', { hasText: new RegExp(`^${nome}$`) }).count();
    await p.evaluate(() => escolherDex('Omega Ruby / Alpha Sapphire|Hoenn'));
    const versao = v => p.click(`#versoes button:text-is("${v}")`);
    await versao('Omega Ruby');
    assert.equal(await tem('Lotad'), 0);
    await versao('Alpha Sapphire');
    await p.click('#lista .card:has(span:text-is("Lotad"))');
    await versao('Ambos');
    assert.equal(await p.getAttribute('#lista .card:has(span:text-is("Lotad"))', 'aria-pressed'), 'true');
  },
  async 'marcar não muda a posição da tela'(p) {
    await p.click('[data-aba=faltando]');
    await p.evaluate(() => scrollTo(0, 3000));
    const ponto = await p.evaluate(() => scrollY);
    await p.mouse.click(100, 400);
    await p.waitForTimeout(500);
    assert.equal(await p.evaluate(() => scrollY), ponto);
  },
  async 'buscar não joga a tela para o topo'(p) {
    await p.evaluate(() => scrollTo(0, 3000));
    await p.fill('#busca', 'char');
    const y = await p.evaluate(() => scrollY);
    assert(y > 0, 'voltou ao topo da página');
    assert(await p.isVisible('#lista .card >> nth=0'));
  },
  async 'setas da ficha depois de marcar'(p) {
    await p.click('[data-aba=faltando]');
    await p.click('#lista .info >> nth=3');
    await p.click('#d-marcar');
    await p.waitForTimeout(400);
    await p.click('#d-prox');
    assert.match(await p.textContent('#d-nome'), /^Charmeleon/);
  },
  async 'backup leva listas e datas'(p) {
    await p.click('#lista .card >> nth=0');
    const [codigo, datas] = await p.evaluate(() => [gerarCodigo(), Object.keys(window.eval('datas').normal.geral)]);
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    await p.click('[data-aba=config]');
    await p.fill('#codigo', codigo);
    await p.click('#substituir');
    assert.deepEqual(await p.evaluate(() => Object.keys(window.eval('datas').normal.geral)), datas);
    assert.equal(await p.textContent('#n-capturados'), '1');
  },
  async 'estatísticas e atalho de jogo'(p) {
    await p.click('#lista .card >> nth=0');
    await p.click('[data-aba=config]');
    await p.click('[data-sub=estat]');
    assert.match(await p.textContent('#estat'), /Capturas por período/);
    await p.click('[data-aba=todos]');
    await p.click('#nome-dex');
    assert(await p.isVisible('#jogos'));
  },
  async 'inglês: troca pelo botão e não sobra texto em português'(p) {
    await p.evaluate(() => escolherDex('Omega Ruby / Alpha Sapphire|Hoenn'));
    await p.click('#lista .card >> nth=0');
    await Promise.all([p.waitForNavigation(), p.click('#idioma')]);
    const portugues = /[ãõçáéíóúâêô]|\b(de|Todos|Faltando|Capturados|Ajustes|Jogo|Trocar|Geração|Buscar)\b/;
    const semPokemon = async () => (await p.evaluate(() => document.body.innerText)).replace(/Pok[ée](mon|dex(es)?|\b)|Flabébé/gi, '');
    const telas = [await semPokemon()];
    await p.click('#lista .info >> nth=0');
    await p.waitForTimeout(500);
    telas.push(await semPokemon());
    await p.keyboard.press('Escape');
    await p.click('[data-aba=config]');
    telas.push(await semPokemon());
    await p.click('[data-sub=estat]');
    telas.push(await semPokemon());
    assert.equal(await p.getAttribute('html', 'lang'), 'en');
    for (const texto of telas) assert.equal(texto.match(portugues)?.[0], undefined, `sobrou português: ${texto.split('\n').find(l => portugues.test(l))}`);
    assert.equal(await p.textContent('#n-capturados'), '1');
  },
  async 'ficha mostra o método de encontro'(p) {
    await p.evaluate(() => escolherDex('Sword / Shield|Galar'));
    await p.fill('#busca', 'grookey');
    await p.click('#lista .info >> nth=0');
    await p.waitForSelector('#d-locais small');
    assert.match(await p.textContent('#d-locais'), /Postwick.*presente · nv\. 5/s);
  },
  async 'sem rolagem para os lados'(p) {
    for (const aba of ['todos', 'config']) {
      await p.click(`[data-aba=${aba}]`);
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 360);
    }
  },
};

servidor.listen(0, async () => {
  const navegador = await chromium.launch();
  let falhas = 0;
  for (const [nome, teste] of Object.entries(testes)) {
    const contexto = await navegador.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: 'block', locale: 'pt-BR' });
    // Sem imagens externas: os testes não dependem da internet
    await contexto.route('**/*githubusercontent*', rota => rota.abort());
    const pagina = await contexto.newPage(), errosDaPagina = [];
    pagina.setDefaultTimeout(8000);
    pagina.on('pageerror', e => errosDaPagina.push(e.message));
    pagina.on('dialog', d => d.accept());
    try {
      await pagina.goto(`http://localhost:${servidor.address().port}/`);
      await teste(pagina);
      assert.deepEqual(errosDaPagina, []);
      console.log(`ok     ${nome}`);
    } catch (e) {
      falhas++;
      console.log(`FALHOU ${nome}\n       ${e.message.split('\n')[0]}`);
    }
    await contexto.close();
  }
  await navegador.close();
  servidor.close();
  process.exit(falhas ? 1 : 0);
});
