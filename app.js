const VERSAO = '2.7'; // a mesma do AndroidManifest.xml (os testes conferem)

// Primeiro e último número de cada geração
const GERACOES = [[1,151],[152,251],[252,386],[387,493],[494,649],[650,721],[722,809],[810,905],[906,1025]];
const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
const CHAVE = 'pokedex-capturados';
const CHAVE_CONFIG = 'pokedex-config';
const MITICOS = new Set([151, 251, 385, 386, 489, 490, 491, 492, 493, 494, 647, 648, 649, 719, 720, 721, 801, 802, 807, 808, 809, 893, 1025]);
// Sem forma atual de obter nos jogos principais, só por eventos já encerrados
// (Victini e Zarude, conforme a Bulbapedia em dez/2026). Atualize se houver novo evento.
const SEM_CAPTURA = new Set([494, 893]);

const $ = id => document.getElementById(id);
// Efeitos em movimento: respeitam o ajuste do app e o "reduzir movimento" do aparelho
const comMovimento = () => config.animar && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const normalizar = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9♀♂]/g, '');

let capturados = new Set(); // o que aparece como capturado na tela atual
let aba = 'todos';
let geracao = 0; // 0 = todas
const config = { dex: '', esconder: false, linha: false, barras: false, evolucao: false, shiny: false, versao: {}, animar: true, vibrar: true, semCaptura: true, miticos: true, gens: GERACOES.map((_, i) => i + 1) };
try { Object.assign(config, JSON.parse(localStorage.getItem(CHAVE_CONFIG))); } catch {}

// Em inglês, os nomes das dex só mudam no "(completa)"
if (IDIOMA === 'en') for (const j of JOGOS) for (const d of j.dexes) d.nome = d.nome.replace('(completa)', '(complete)');
const DEXES = new Map(JOGOS.flatMap(j => j.dexes.map(d => [d.id, { ...d, jogo: j.jogo }])));
const geracaoDe = num => GERACOES.findIndex(([a, b]) => num >= a && num <= b) + 1;

// Versões de cada jogo (mesma ordem usada em locais.json)
const VERSOES = {
  'Red / Blue / Green / Yellow': ['Red', 'Blue', 'Green', 'Yellow'],
  'Gold / Silver / Crystal': ['Gold', 'Silver', 'Crystal'],
  'Ruby / Sapphire / Emerald': ['Ruby', 'Sapphire', 'Emerald'],
  'FireRed / LeafGreen': ['FireRed', 'LeafGreen'],
  'Diamond / Pearl': ['Diamond', 'Pearl'],
  'HeartGold / SoulSilver': ['HeartGold', 'SoulSilver'],
  'Black / White': ['Black', 'White'],
  'Black 2 / White 2': ['Black 2', 'White 2'],
  'X / Y': ['X', 'Y'],
  'Omega Ruby / Alpha Sapphire': ['Omega Ruby', 'Alpha Sapphire'],
  'Sun / Moon': ['Sun', 'Moon'],
  'Ultra Sun / Ultra Moon': ['Ultra Sun', 'Ultra Moon'],
  "Let's Go Pikachu / Eevee": ["Let's Go Pikachu", "Let's Go Eevee"],
  'Sword / Shield': ['Sword', 'Shield'],
  'Brilliant Diamond / Shining Pearl': ['Brilliant Diamond', 'Shining Pearl'],
  'Scarlet / Violet': ['Scarlet', 'Violet'],
};
const rotuloJuntos = jogo => VERSOES[jogo].length > 2 ? T('Todos', 'All') : T('Ambos', 'Both');

// Listas salvas. "geral" é a National completa; cada jogo tem "ambos" e uma por versão.
// Normal e shiny são guardadas separadas; "geral" normal continua na chave antiga.
const CHAVES = { normal: [CHAVE, 'pokedex-listas'], shiny: ['pokedex-shiny', 'pokedex-shiny-listas'] };
function ler([chaveGeral, chaveJogos]) {
  const listas = new Map();
  try {
    listas.set('geral', new Set(JSON.parse(localStorage.getItem(chaveGeral)) || []));
    for (const [slot, nums] of Object.entries(JSON.parse(localStorage.getItem(chaveJogos)) || {}))
      listas.set(slot, new Set(nums));
  } catch {}
  return listas;
}
const colecoes = { normal: ler(CHAVES.normal), shiny: ler(CHAVES.shiny) };
// Data de cada captura, para as estatísticas: datas[tipo][slot][número] = ms
const CHAVE_DATAS = 'pokedex-datas';
const datas = { normal: {}, shiny: {} };
try { Object.assign(datas, JSON.parse(localStorage.getItem(CHAVE_DATAS))); } catch {}
function salvar(tipo) {
  const [chaveGeral, chaveJogos] = CHAVES[tipo];
  const jogos = [...colecoes[tipo]].filter(([slot]) => slot !== 'geral').map(([slot, set]) => [slot, [...set]]);
  try {
    localStorage.setItem(chaveGeral, JSON.stringify([...(colecoes[tipo].get('geral') || [])]));
    localStorage.setItem(chaveJogos, JSON.stringify(Object.fromEntries(jogos)));
    localStorage.setItem(CHAVE_DATAS, JSON.stringify(datas));
    return true;
  } catch { return false; }
}
// Primeira vez com listas por jogo: copia a lista antiga para o jogo que já estava escolhido
try {
  if (localStorage.getItem('pokedex-listas') === null) {
    const dex = DEXES.get(config.dex);
    const geral = colecoes.normal.get('geral');
    if (dex && geral?.size) colecoes.normal.set(`${dex.jogo}|ambos`, new Set(geral));
    salvar('normal');
  }
} catch {}

const tipoColecao = () => config.shiny ? 'shiny' : 'normal';
const jogoAtual = () => DEXES.get(config.dex)?.jogo;
const versaoDe = jogo => VERSOES[jogo]?.includes(config.versao[jogo]) ? config.versao[jogo] : 'ambos';
// Cada jogo tem uma lista só; a versão escolhida apenas filtra o que aparece.
// (slots "jogo|versão" são de quando as versões eram separadas: continuam somados)
const slotAtual = () => jogoAtual() ? `${jogoAtual()}|ambos` : 'geral';
function slotsDaTela() {
  const jogo = jogoAtual(), slots = [...colecoes[tipoColecao()].keys()];
  return jogo ? slots.filter(s => s.startsWith(`${jogo}|`)) : slots;
}
function calcularCapturados() {
  const listas = colecoes[tipoColecao()];
  capturados = new Set(slotsDaTela().flatMap(s => [...(listas.get(s) || [])]));
}
// Marca ou desmarca. Devolve uma função que desfaz (com a data original), ou false se cancelado.
function alternar(num) {
  const tipo = tipoColecao(), listas = colecoes[tipo], slot = slotAtual();
  let desfazer;
  if (capturados.has(num)) {
    const donas = slotsDaTela().filter(s => listas.get(s)?.has(num));
    // Na National completa, desmarcar apaga também dos jogos: confirma antes
    const jogos = [...new Set(donas.filter(s => s !== 'geral').map(s => s.split('|')[0]))];
    if (!jogoAtual() && jogos.length && !confirm(`${T(`Desmarcar ${NOMES[num - 1]} também em:`, `Also unmark ${NOMES[num - 1]} in:`)}\n${jogos.join('\n')}?`)) return false;
    const antes = donas.map(s => [s, datas[tipo][s]?.[num]]);
    donas.forEach(s => { listas.get(s).delete(num); delete datas[tipo][s]?.[num]; });
    desfazer = () => antes.forEach(([s, quando]) => {
      listas.get(s).add(num);
      if (quando) (datas[tipo][s] ||= {})[num] = quando;
    });
  } else {
    if (!listas.has(slot)) listas.set(slot, new Set());
    listas.get(slot).add(num);
    (datas[tipo][slot] ||= {})[num] = Date.now();
    desfazer = () => { listas.get(slot).delete(num); delete datas[tipo][slot]?.[num]; };
  }
  if (!salvar(tipo)) alert(T('Não foi possível salvar neste navegador.', 'Could not save in this browser.'));
  calcularCapturados();
  return () => { desfazer(); salvar(tipo); calcularCapturados(); };
}

// Tipos (ids do PokeAPI)
const NOMES_TIPOS = T(['Normal', 'Lutador', 'Voador', 'Venenoso', 'Terrestre', 'Pedra', 'Inseto', 'Fantasma', 'Aço', 'Fogo', 'Água', 'Planta', 'Elétrico', 'Psíquico', 'Gelo', 'Dragão', 'Sombrio', 'Fada'],
  ['Normal', 'Fighting', 'Flying', 'Poison', 'Ground', 'Rock', 'Bug', 'Ghost', 'Steel', 'Fire', 'Water', 'Grass', 'Electric', 'Psychic', 'Ice', 'Dragon', 'Dark', 'Fairy']);
const CORES_TIPOS = ['#8a8a6e', '#b83a30', '#7d6fc4', '#8e3f96', '#a8843a', '#98843a', '#7f9220', '#63508a', '#72728c', '#d9641e', '#3f72c8', '#4f9a37', '#b08c00', '#d8416f', '#3c9696', '#5f35d8', '#624d40', '#b8628a'];
const seloTipo = t => Object.assign(document.createElement('b'), { className: 'tipo', textContent: NOMES_TIPOS[t - 1], style: `background:${CORES_TIPOS[t - 1]}` });
const sprite = num => `${SPRITES}${config.shiny ? 'shiny/' : ''}${num}.png`;
let tipoFiltro = 0;

// Número do Pokémon evoluído -> [de qual evolui, como]
const COMO_EVOLUIU = new Map(Object.entries(T(EVOLUI, EVOLUI_EN)).flatMap(([de, lista]) =>
  lista.map(([para, como]) => [para, [Number(de), como]])));

const itens = NOMES.map((nome, i) => {
  const num = i + 1;
  const tipos = TIPOS[i];
  const li = document.createElement('li');
  li.innerHTML = `<button type="button" class="card"><img loading="lazy" alt="" width="96" height="96"><small></small><span></span><i></i></button><button type="button" class="info">i</button>`;
  li.style.setProperty('--tipo', CORES_TIPOS[tipos[0] - 1]);
  li.style.setProperty('--tipo2', CORES_TIPOS[(tipos[1] || tipos[0]) - 1]);
  li.querySelector('span').textContent = nome;
  li.querySelector('i').append(...tipos.map(seloTipo));
  const botao = li.firstChild;
  if (COMO_EVOLUIU.has(num)) {
    const [de, como] = COMO_EVOLUIU.get(num);
    const linha = document.createElement('em');
    linha.textContent = `${T('De', 'From')} ${NOMES[de - 1]}: ${como}`;
    botao.append(linha);
  }
  botao.onclick = () => marcar(num);
  botao.oncontextmenu = e => { e.preventDefault(); abrirDetalhe(num); };
  const info = li.querySelector('.info');
  info.setAttribute('aria-label', T(`Detalhes de ${nome}`, `${nome} details`));
  info.onclick = () => abrirDetalhe(num);
  const [familia, estagio] = EVOLUCAO[i];
  return { num, li, botao, img: li.querySelector('img'), tipos, familia, estagio, gen: geracaoDe(num), busca: normalizar(nome), rotulo: li.querySelector('small') };
});

// A ficha aberta cobre a página: os avisos precisam ficar dentro dela
const camada = () => $('detalhe').open ? $('detalhe') : document.body;
$('detalhe').addEventListener('close', () => document.body.append($('desfazer'), $('festa')));

// Aviso com "Desfazer", para toques sem querer
let fimDesfazer;
function oferecerDesfazer(num, pego, desfazer) {
  const caixa = $('desfazer');
  caixa.querySelector('span').textContent = `${NOMES[num - 1]} ${pego ? T('capturado', 'caught') : T('desmarcado', 'unmarked')}`;
  caixa.querySelector('button').onclick = () => {
    caixa.hidden = true;
    desfazer();
    const p = itens[num - 1];
    p.botao.setAttribute('aria-pressed', capturados.has(num));
    reagir(p.botao, capturados.has(num));
    if ($('detalhe').open) atualizarBotaoDetalhe();
  };
  camada().append(caixa);
  caixa.hidden = false;
  clearTimeout(fimDesfazer);
  fimDesfazer = setTimeout(() => { caixa.hidden = true; }, 4000);
}

function marcar(num) {
  const p = itens[num - 1];
  const desfazer = alternar(num);
  if (!desfazer) return;
  const pego = capturados.has(num);
  p.botao.setAttribute('aria-pressed', pego);
  reagir(p.botao, pego);
  oferecerDesfazer(num, pego, desfazer);
  if (pego) comemorar(p);
}

// Aviso (e confete) ao completar uma geração ou a dex
let fimAviso;
function comemorar(p) {
  const naDex = ordenados.filter(permitido);
  if (!naDex.includes(p)) return;
  const completa = lista => lista.every(x => capturados.has(x.num));
  const texto = completa(naDex) ? T('🏆 Pokédex completa!', '🏆 Pokédex complete!')
    : completa(naDex.filter(x => x.gen === p.gen)) ? T(`🎉 Geração ${p.gen} completa!`, `🎉 Generation ${p.gen} complete!`) : '';
  if (!texto) return;
  camada().append($('festa'));
  $('festa').textContent = texto;
  $('festa').hidden = false;
  clearTimeout(fimAviso);
  fimAviso = setTimeout(() => { $('festa').hidden = true; }, 3000);
  if (config.vibrar) navigator.vibrate?.([60, 40, 60, 40, 120]);
  if (!comMovimento()) return;
  for (let i = 0; i < 60; i++) {
    const c = document.createElement('div');
    c.className = 'confete';
    c.style.left = `${Math.random() * 100}vw`;
    c.style.background = CORES_TIPOS[i % CORES_TIPOS.length];
    camada().append(c);
    c.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(105vh) rotate(${720 * Math.random()}deg)` }],
      { duration: 1400 + Math.random() * 1200, easing: 'ease-in' }).onfinish = () => c.remove();
  }
}

// Tela de detalhes
const noApp = /; wv\)/.test(navigator.userAgent); // app Android (WebView)
// Métodos de encontro (ids do PokeAPI) usados no locais.json
const METODOS = {1:['grama/chão','walking'],2:['Old Rod','Old Rod'],3:['Good Rod','Good Rod'],4:['Super Rod','Super Rod'],5:['surfando','surfing'],6:['Rock Smash','Rock Smash'],7:['Headbutt','Headbutt'],8:['grama escura','dark grass'],9:['grama tremendo','rustling grass'],10:['poeira em caverna','dust cloud'],11:['sombra na ponte','bridge shadow'],12:['pesca em ondulação','fishing in ripples'],13:['surf em ondulação','surfing in ripples'],14:['flores amarelas','yellow flowers'],15:['flores roxas','purple flowers'],16:['flores vermelhas','red flowers'],17:['terreno acidentado','rough terrain'],18:['presente','gift'],19:['ovo de presente','gift egg'],20:['encontro único','static encounter'],21:['Poké Flute','Poké Flute'],22:['Headbutt (árvore rara)','Headbutt (low rate tree)'],23:['Headbutt','Headbutt'],24:['Headbutt (árvore comum)','Headbutt (high rate tree)'],25:['Squirtbottle','Squirtbottle'],26:['Wailmer Pail','Wailmer Pail'],27:['algas, com Dive','seaweed (Dive)'],28:['errante na grama','roaming (grass)'],29:['errante na água','roaming (water)'],30:['Devon Scope','Devon Scope'],31:['pesca de Feebas','Feebas fishing'],32:['Island Scan','Island Scan'],33:['chamado SOS','SOS call'],34:['água borbulhando','bubbling spot'],35:['árvore de berries','berry tree'],36:['troca com personagem','in-game trade'],37:['SOS na água borbulhando','SOS at bubbling spot'],38:['à vista no mapa','overworld'],39:['à vista na água','overworld (water)'],40:['voando no mapa','overworld (flying)'],41:['aparição especial','special spawn'],42:['aparição especial voando','special flying spawn'],43:['aparição especial na água','special water spawn'],44:['horda','horde'],54:['Hidden Grotto','Hidden Grotto'],55:['árvore com mel','honey tree'],56:['no chão de terra','dirt patch'],57:['andando pelo mapa','wandering'],58:['andando na água','wandering (water)'],59:['perseguição na água','chase (water)'],60:['Dynamax Adventure','Dynamax Adventure'],61:['Max Raid','Max Raid'],62:['emboscada na lixeira','trash can ambush'],63:['emboscada no arbusto','bush ambush'],64:['emboscada do teto','ceiling ambush'],65:['emboscada do chão','ground ambush'],66:['emboscada do céu','sky ambush']};
let locais;
let aberto = 0;
async function abrirDetalhe(num) {
  aberto = num;
  const p = itens[num - 1], d = $('detalhe'), nome = NOMES[num - 1];
  // Marcar tira o cartão da aba, mas a ficha continua seguindo a lista de quando abriu
  if (!d.open) navegacao = naTela;
  $('d-nome').textContent = `${nome} #${String(num).padStart(4, '0')}`;
  $('d-img').src = `${SPRITES}other/home/${config.shiny ? 'shiny/' : ''}${num}.png`;
  $('d-img').alt = nome;
  $('d-tipos').replaceChildren(...p.tipos.map(seloTipo));
  atualizarBotaoDetalhe();
  const familia = itens.filter(x => x.familia === p.familia).sort((a, b) => a.estagio - b.estagio || a.num - b.num);
  $('d-evolucao').replaceChildren(...familia.map(x => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-current', x.num === num);
    const como = COMO_EVOLUIU.get(x.num)?.[1] || (familia.length > 1 ? T('Primeiro estágio', 'First stage') : T('Não evolui', 'Does not evolve'));
    b.append(Object.assign(new Image(), { src: sprite(x.num), alt: '' }),
      Object.assign(document.createElement('strong'), { textContent: NOMES[x.num - 1] }),
      Object.assign(document.createElement('small'), { textContent: como }));
    b.onclick = () => abrirDetalhe(x.num);
    return b;
  }));
  $('d-bulba').hidden = noApp;
  $('d-bulba').href = `https://bulbapedia.bulbagarden.net/wiki/${encodeURIComponent(nome.replaceAll(' ', '_'))}_(Pok%C3%A9mon)#Game_locations`;
  d.style.setProperty('--tipo', CORES_TIPOS[p.tipos[0] - 1]);
  atualizarSetas();
  if (!d.open) d.showModal();
  d.scrollTop = 0;
  mostrarLocais(num);
}
// Anterior/próximo seguem a lista que está na tela
let naTela = [];
let navegacao = [];
function vizinho(passo) {
  const i = navegacao.indexOf(aberto);
  return i < 0 ? undefined : navegacao[i + passo];
}
function atualizarSetas() {
  $('d-ant').disabled = !vizinho(-1);
  $('d-prox').disabled = !vizinho(1);
}
$('d-ant').onclick = () => { const n = vizinho(-1); if (n) abrirDetalhe(n); };
$('d-prox').onclick = () => { const n = vizinho(1); if (n) abrirDetalhe(n); };

// Botão voltar do Android: fecha a ficha ou sai dos ajustes. false = pode fechar o app.
window.voltar = () => {
  if ($('detalhe').open) { $('detalhe').close(); return true; }
  if (aba !== 'todos') { document.querySelector('[data-aba="todos"]').click(); return true; }
  return false;
};

addEventListener('scroll', () => { $('topo').hidden = scrollY < 900; }, { passive: true });
$('topo').onclick = () => scrollTo({ top: 0, behavior: comMovimento() ? 'smooth' : 'auto' });

function atualizarBotaoDetalhe() {
  const pego = capturados.has(aberto);
  $('d-marcar').textContent = pego ? T('✓ Capturado (tocar para desmarcar)', '✓ Caught (tap to unmark)') : T('Marcar como capturado', 'Mark as caught');
  $('d-marcar').setAttribute('aria-pressed', pego);
}
async function mostrarLocais(num) {
  const jogo = jogoAtual(), caixa = $('d-locais');
  const escrever = (...linhas) => caixa.replaceChildren(...linhas.map(t => Object.assign(document.createElement('li'), { textContent: t })));
  $('d-jogo').textContent = jogo ? `${T('Locais registrados em', 'Recorded locations in')} ${versaoDe(jogo) === 'ambos' ? jogo : versaoDe(jogo)}` : T('Locais registrados', 'Recorded locations');
  if (!jogo) return escrever(T('Escolha um jogo em Ajustes para ver os locais.', 'Pick a game in Settings to see locations.'));
  escrever(T('Carregando…', 'Loading…'));
  try { locais ||= await (await fetch('locais.json?v=22')).json(); }
  catch { return escrever(T('Sem conexão para carregar os locais.', 'No connection to load locations.')); }
  if (aberto !== num || jogoAtual() !== jogo) return;
  const versoes = VERSOES[jogo] || [jogo], v = versoes.indexOf(versaoDe(jogo));
  const achados = (locais[jogo]?.[num] || []).filter(([, vs]) => v < 0 || vs.includes(v));
  if (!locais[jogo]) return escrever(T('Ainda não há dados de locais para este jogo.', 'No location data for this game yet.'));
  if (!achados.length) return escrever(T('Sem local registrado. Pode ser por evolução, troca, evento ou método especial.', 'No location on record. It may come from evolution, trade, an event or a special method.'));
  // O mesmo local pode ter uma linha por versão: junta métodos, níveis e versões
  const porLocal = new Map();
  for (const [local, vs, metodos, min, max] of achados) {
    const x = porLocal.get(local) || { vs: new Set(), metodos: new Set(), min, max };
    vs.forEach(i => x.vs.add(i));
    metodos.forEach(m => x.metodos.add(T(...(METODOS[m] || ['outro método', 'other method']))));
    x.min = Math.min(x.min, min);
    x.max = Math.max(x.max, max);
    porLocal.set(local, x);
  }
  caixa.replaceChildren(...[...porLocal].map(([local, x]) => {
    const so = v < 0 && x.vs.size < versoes.length ? ` (${T('só', 'only')} ${[...x.vs].sort().map(i => versoes[i]).join(', ')})` : '';
    const nivel = x.max > 1 ? ` · ${T('nv.', 'lv.')} ${x.min === x.max ? x.min : `${x.min}–${x.max}`}` : '';
    return criar('li', {}, local + so, criar('small', { textContent: [...x.metodos].join(', ') + nivel }));
  }));
}
$('d-fechar').onclick = () => $('detalhe').close();
$('detalhe').onclick = e => { if (e.target === $('detalhe')) $('detalhe').close(); };
$('d-marcar').onclick = () => { marcar(aberto); atualizarBotaoDetalhe(); };

NOMES_TIPOS.forEach((n, i) => $('tipo').append(new Option(n, i + 1)));
$('tipo').onchange = () => { tipoFiltro = Number($('tipo').value); scrollTo(0, 0); atualizar(); };
$('shiny').onclick = () => { config.shiny = !config.shiny; salvarConfig(); };

[T('Todas', 'All'), ...GERACOES.map((_, i) => `Gen ${i + 1}`)].forEach((rotulo, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = rotulo;
  b.setAttribute('aria-label', i ? T(`Geração ${i}`, `Generation ${i}`) : T('Todas as gerações', 'All generations'));
  b.setAttribute('aria-pressed', i === 0);
  b.onclick = () => {
    geracao = i;
    [...$('geracoes').children].forEach((x, j) => x.setAttribute('aria-pressed', i === j));
    scrollTo(0, 0);
    atualizar();
  };
  $('geracoes').append(b);
});

document.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => {
  aba = b.dataset.aba;
  escopo = null; // estatísticas voltam a seguir o jogo escolhido
  document.querySelectorAll('[data-aba]').forEach(x => x.setAttribute('aria-pressed', x === b));
  scrollTo(0, 0);
  atualizar();
});
for (const b of $('subabas').children) b.onclick = () => { subaba = b.dataset.sub; escopo = null; scrollTo(0, 0); atualizar(); };
// Ao buscar, só volta até o começo da lista se você já tinha rolado além dele
$('busca').oninput = () => {
  const inicio = document.querySelector('header').offsetHeight;
  atualizar();
  if (scrollY > inicio) scrollTo(0, inicio);
};
// Atalho no topo para escolher o jogo
$('nome-dex').onclick = () => {
  subaba = 'ajustes';
  document.querySelector('[data-aba="config"]').click();
  $('seletor').open = true;
};

// Números da Pokédex escolhida (número nacional -> número na dex)
let numeros;
let ordenados = [];
function aplicarDex() {
  const dex = DEXES.get(config.dex);
  numeros = new Map(dex ? dex.lista : itens.map(p => [p.num, p.num]));
  ordenados = [...numeros.keys()].map(n => itens[n - 1]);
  $('dex-topo').textContent = dex ? `${dex.jogo} · ${dex.nome}` : T('National completa', 'Full National');
  $('versoes').replaceChildren(...botoesVersao(dex?.jogo));
}

// Botões de versão: cada uma e "Ambos"/"Todos"
function botoesVersao(jogo, atual = versaoDe(jogo), escolher = usarVersao) {
  if (!VERSOES[jogo]) return [];
  return [...VERSOES[jogo], 'ambos'].map(v => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = v === 'ambos' ? rotuloJuntos(jogo) : v;
    b.dataset.jogo = jogo;
    b.dataset.versao = v;
    b.setAttribute('aria-pressed', atual === v);
    b.onclick = () => escolher(jogo, v);
    return b;
  });
}
function usarVersao(jogo, v) {
  config.versao[jogo] = v;
  if (jogoAtual() !== jogo) config.dex = JOGOS.find(j => j.jogo === jogo).dexes[0].id;
  aplicarDex();
  marcarDex();
  salvarConfig();
}

let ordemNaTela = '';
// Retorno ao marcar/desmarcar: animação e vibração
function reagir(botao, pego) {
  if (config.vibrar) navigator.vibrate?.(pego ? 40 : [20, 60, 20]);
  if (!comMovimento()) return atualizar();

  const familiaNaBusca = config.linha && normalizar($('busca').value) !== '';
  const vaiSumir = aba === 'capturados' ? !pego : aba === 'faltando' ? pego : pego && config.esconder && !familiaNaBusca;
  const quadros = vaiSumir
    ? [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.1)', opacity: 1, offset: .35 }, { transform: 'scale(.6)', opacity: 0 }]
    : pego
      ? [{ transform: 'scale(1)' }, { transform: 'scale(1.14)', boxShadow: '0 0 0 6px #1f9d5566' }, { transform: 'scale(1)' }]
      : [{ transform: 'scale(1)' }, { transform: 'scale(.88)' }, { transform: 'scale(1)' }];
  botao.animate(quadros, { duration: 280, easing: 'ease-out' });
  // Se o cartão vai sair da lista, espera a animação terminar
  vaiSumir ? setTimeout(atualizar, 260) : atualizar();
}

// Na visão de uma versão, somem os que só dá para pegar na outra
function naVersao(num) {
  const jogo = jogoAtual();
  return !jogo || !AUSENTES[jogo]?.[versaoDe(jogo)]?.includes(num);
}

const permitido = p => naVersao(p.num) && (config.semCaptura || !SEM_CAPTURA.has(p.num)) && (config.miticos || !MITICOS.has(p.num));

function atualizar() {
  const termo = normalizar($('busca').value);
  const emConfig = aba === 'config';
  const emEstat = emConfig && subaba === 'estat';
  $('config').hidden = !emConfig || emEstat;
  $('estat').hidden = !emEstat;
  $('subabas').hidden = !emConfig;
  for (const b of $('subabas').children) b.setAttribute('aria-pressed', b.dataset.sub === subaba);
  document.body.classList.toggle('ajustes', emConfig);
  $('lista').classList.toggle('com-evolucao', config.evolucao);
  $('lista').hidden = $('busca').hidden = $('geracoes').hidden = $('filtros').hidden = emConfig;
  $('versoes').hidden = !VERSOES[jogoAtual()];
  $('shiny').setAttribute('aria-pressed', config.shiny);
  calcularCapturados();
  if (emEstat) mostrarEstatisticas();
  for (const p of itens) p.botao.setAttribute('aria-pressed', capturados.has(p.num));

  // Linha evolutiva: mostra a família inteira, mesmo fora da geração ou da dex escolhida
  const porFamilia = config.linha && termo !== '';
  const daGeracao = p => !geracao || p.gen === geracao;
  const naDex = ordenados.filter(permitido);
  let candidatos = naDex.filter(p => daGeracao(p) && p.busca.includes(termo) && (!tipoFiltro || p.tipos.includes(tipoFiltro)));
  if (porFamilia) {
    const familias = new Set(candidatos.map(p => p.familia));
    candidatos = itens.filter(p => permitido(p) && familias.has(p.familia))
      .sort((a, b) => a.familia - b.familia || a.estagio - b.estagio || a.num - b.num);
  }
  const visiveis = candidatos.filter(p => {
    const pego = capturados.has(p.num);
    if (aba === 'capturados') return pego;
    if (aba === 'faltando') return !pego;
    return porFamilia || !(config.esconder && pego);
  });

  naTela = visiveis.map(p => p.num);
  // Quantidades nas abas (respeitam geração e tipo)
  const base = naDex.filter(p => daGeracao(p) && (!tipoFiltro || p.tipos.includes(tipoFiltro)));
  const tem = base.filter(p => capturados.has(p.num)).length;
  $('n-todos').textContent = base.length;
  $('n-faltando').textContent = base.length - tem;
  $('n-capturados').textContent = tem;

  // Só reorganiza os cartões quando a ordem muda
  const ordem = visiveis.map(p => p.num).join();
  if (ordem !== ordemNaTela) {
    ordemNaTela = ordem;
    // Mexe só no que mudou: esvaziar a lista inteira jogava a tela para o topo
    const lista = $('lista'), manter = new Set(visiveis.map(p => p.li));
    for (const li of [...lista.children]) if (!manter.has(li)) li.remove();
    visiveis.forEach((p, i) => { if (lista.children[i] !== p.li) lista.insertBefore(p.li, lista.children[i] || null); });
  }
  for (const p of visiveis) {
    if (p.img.getAttribute('src') !== sprite(p.num)) p.img.src = sprite(p.num);
    const n = numeros.get(p.num);
    p.rotulo.textContent = n === undefined ? 'Fora desta dex'
      : '#' + String(n).padStart(config.dex ? 3 : 4, '0');
  }

  // Contador e barras
  const conta = lista => [lista.filter(p => capturados.has(p.num)).length, lista.length];
  const contabilizados = naDex.filter(p =>
    geracao ? p.gen === geracao : !config.barras || config.gens.includes(p.gen));
  const [pegos, total] = conta(contabilizados);
  $('contador').textContent = `${pegos} ${T('de', 'of')} ${total} ${config.shiny ? 'shiny' : T('capturados', 'caught')}`;
  const porcento = total ? Math.floor(pegos / total * 100) : 0;
  $('percentual').textContent = pegos && !porcento ? '<1%' : `${porcento}%`;
  $('progresso').style.width = `${total ? pegos / total * 100 : 0}%`;

  $('por-geracao').hidden = !config.barras || emConfig;
  $('por-geracao').replaceChildren(...[...config.gens].sort((a, b) => a - b).flatMap(g => {
    const [p, t] = conta(naDex.filter(x => x.gen === g));
    if (!t) return [];
    const bloco = document.createElement('button');
    bloco.type = 'button';
    bloco.className = p === t ? 'completa' : '';
    bloco.setAttribute('aria-pressed', geracao === g);
    bloco.innerHTML = `<span><b>Gen ${g}</b> ${p}/${t}</span><i><i style="width:${p / t * 100}%"></i></i>`;
    bloco.onclick = () => $('geracoes').children[geracao === g ? 0 : g].click();
    return [bloco];
  }));

  $('vazio').hidden = emConfig || visiveis.length > 0;
  $('vazio').textContent = aba === 'capturados' && !termo ? T('Nenhum capturado aqui ainda.', 'Nothing caught here yet.')
    : (config.esconder || aba === 'faltando') && !termo && total && pegos === total ? T('Tudo capturado por aqui!', 'All caught here!')
    : T('Nenhum Pokémon encontrado.', 'No Pokémon found.');
}

// Configurações
function salvarConfig() {
  try { localStorage.setItem(CHAVE_CONFIG, JSON.stringify(config)); } catch {}
  $('escolha-gens').hidden = !config.barras;
  atualizar();
}
// Visual de cada jogo: geração de lançamento, cores das versões e mascotes (número nacional)
const TEMAS = {
  'Red / Blue / Green / Yellow': [1, ['#d32f2f', '#1e63c4'], [6, 9]],
  'Gold / Silver / Crystal': [2, ['#c99a1e', '#8d99a6'], [250, 249]],
  'Ruby / Sapphire / Emerald': [3, ['#b3202c', '#1c4fa0', '#1f8a55'], [383, 382]],
  'FireRed / LeafGreen': [3, ['#e8562a', '#4c9a3a'], [6, 3]],
  'Diamond / Pearl': [4, ['#5a7fb5', '#c9788f'], [483, 484]],
  'Platinum': [4, ['#6d6f7a', '#a9abb5'], [487]],
  'HeartGold / SoulSilver': [4, ['#b98a14', '#7f8fa3'], [250, 249]],
  'Black / White': [5, ['#222226', '#b9b9bf'], [643, 644]],
  'Black 2 / White 2': [5, ['#1f2a38', '#a8bccd'], [646]],
  'X / Y': [6, ['#1f6fb2', '#c2334d'], [716, 717]],
  'Omega Ruby / Alpha Sapphire': [6, ['#a3222b', '#1d4f91'], [10078, 10077]],
  'Sun / Moon': [7, ['#e8871e', '#4b3f91'], [791, 792]],
  'Ultra Sun / Ultra Moon': [7, ['#d65a1f', '#33307a'], [800]],
  "Let's Go Pikachu / Eevee": [7, ['#e0b400', '#a8743a'], [25, 133]],
  'Sword / Shield': [8, ['#1797c9', '#c2185b'], [888, 889]],
  'Brilliant Diamond / Shining Pearl': [8, ['#3f78c4', '#d0708f'], ['other/home/483', 'other/home/484']],
  'Legends: Arceus': [8, ['#2f5d50', '#c2a867'], [493]],
  'Scarlet / Violet': [9, ['#c62f2f', '#6a3fa0'], [1007, 1008]],
  'Legends: Z-A': [9, ['#0f7a5f', '#1b3b4a'], [718]],
};

function escolherDex(id) {
  config.dex = id;
  aplicarDex();
  marcarDex();
  $('seletor').open = false;
  salvarConfig();
}
function botaoDex(id, titulo, detalhe, escolher) {
  const b = document.createElement('button');
  b.type = 'button';
  b.append(Object.assign(document.createElement('strong'), { textContent: titulo }),
    Object.assign(document.createElement('small'), { textContent: detalhe }));
  b.dataset.dex = id;
  b.onclick = () => escolher(id);
  return b;
}
function tituloDex(id) {
  const dex = DEXES.get(id);
  return dex ? `${dex.jogo} · ${dex.nome.startsWith('Regional') ? `Regional · ${dex.nome.replace('Regional: ', '')}` : 'National'}` : T('National completa', 'Full National');
}
// Marca nos cartões a Pokédex e a versão escolhidas
function pintarCartoes(destino, dexId, versao, escolher) {
  for (const c of destino.querySelectorAll('.chips')) c.replaceChildren(...botoesVersao(c.dataset.jogo, versao(c.dataset.jogo), escolher));
  for (const b of destino.querySelectorAll('button[data-dex]')) b.setAttribute('aria-pressed', b.dataset.dex === dexId);
}
function marcarDex() {
  $('dex-atual').textContent = tituloDex(config.dex);
  pintarCartoes($('jogos'), config.dex, versaoDe, usarVersao);
}

// Cartões coloridos de cada jogo, por geração
function montarCartoes(destino, escolher) {
destino.append(botaoDex('', T('National completa', 'Full National'), T('Todos os 1025', 'All 1025'), escolher));
for (let gen = 1; gen <= 9; gen++) {
  const titulo = document.createElement('h2');
  titulo.textContent = T(`Geração ${gen}`, `Generation ${gen}`);
  destino.append(titulo);
  for (const j of JOGOS) {
    // Jogo sem tema definido vai para a última geração, com cor neutra
    const [g, cores, mascotes] = TEMAS[j.jogo] || [9, ['#666', '#999'], []];
    if (g !== gen) continue;
    const card = document.createElement('article');
    card.className = 'jogo';
    card.innerHTML = '<div class="faixa"></div><h3></h3><div class="chips"></div><p></p><div class="opcoes"></div>';
    const faixa = card.querySelector('.faixa');
    faixa.style.background = `linear-gradient(115deg, ${cores.join(', ')})`;
    faixa.append(...mascotes.map(n => Object.assign(new Image(), { src: `${SPRITES}${n}.png`, alt: '', loading: 'lazy',
      className: String(n).startsWith('other/') ? 'render' : '' })));
    card.querySelector('h3').textContent = j.jogo;
    card.querySelector('.chips').dataset.jogo = j.jogo;
    card.querySelector('p').textContent = j.dexes.length > 1 ? T(`Escolha uma das ${j.dexes.length} opções:`, `Pick one of ${j.dexes.length} options:`) : T('Só tem Pokédex regional:', 'Regional Pokédex only:');
    card.querySelector('.opcoes').append(...j.dexes.map(d => d.nome.startsWith('Regional')
      ? botaoDex(d.id, 'Regional', `${d.nome.replace('Regional: ', '')} · ${d.lista.length}`, escolher)
      : botaoDex(d.id, 'National', T(`Todos até #${d.lista.length}`, `Up to #${d.lista.length}`), escolher)));
    destino.append(card);
  }
}
}
montarCartoes($('jogos'), escolherDex);
if (!DEXES.has(config.dex)) config.dex = '';
marcarDex();
for (const id of ['esconder', 'linha', 'barras', 'evolucao', 'animar', 'vibrar', 'semCaptura', 'miticos']) {
  $(id).checked = config[id];
  $(id).onchange = () => { config[id] = $(id).checked; salvarConfig(); };
}
GERACOES.forEach((_, i) => {
  const rotulo = document.createElement('label');
  rotulo.innerHTML = `<input type="checkbox"> Gen ${i + 1}`;
  const caixa = rotulo.firstChild;
  caixa.checked = config.gens.includes(i + 1);
  caixa.onchange = () => {
    config.gens = config.gens.filter(g => g !== i + 1);
    if (caixa.checked) config.gens.push(i + 1);
    salvarConfig();
  };
  $('escolha-gens').append(rotulo);
});
$('escolha-gens').hidden = !config.barras;

// Backup: cada lista vira 1 bit por Pokémon
const TAMANHO = Math.ceil(NOMES.length / 8);
function compactar(set) {
  const bytes = new Uint8Array(TAMANHO);
  for (const n of set) bytes[(n - 1) >> 3] |= 1 << ((n - 1) % 8);
  return btoa(String.fromCharCode(...bytes));
}
function descompactar(b64) {
  const bin = atob(b64);
  if (bin.length !== TAMANHO) throw new Error('codigo');
  return new Set(NOMES.map((_, i) => i + 1).filter(n => bin.charCodeAt((n - 1) >> 3) & (1 << ((n - 1) % 8))));
}
function gerarCodigo() {
  const dados = {};
  for (const [tipo, listas] of Object.entries(colecoes))
    dados[tipo] = Object.fromEntries([...listas].filter(([, s]) => s.size).map(([slot, s]) => [slot, compactar(s)]));
  // Datas compactas: "número:segundos em base 36"
  dados.datas = {};
  for (const [tipo, listas] of Object.entries(colecoes))
    dados.datas[tipo] = Object.fromEntries([...listas].map(([slot, set]) =>
      [slot, [...set].flatMap(n => datas[tipo][slot]?.[n] ? [`${n}:${Math.round(datas[tipo][slot][n] / 1000).toString(36)}`] : []).join()])
      .filter(([, texto]) => texto));
  return 'PKDX2:' + btoa(JSON.stringify(dados));
}
// Devolve { normal: Map, shiny?: Map }. PKDX1 é o formato antigo (só a lista geral).
function lerCodigo(texto) {
  const limpo = texto.replace(/\s/g, '');
  if (limpo.startsWith('PKDX1:')) return { normal: new Map([['geral', descompactar(limpo.slice(6))]]) };
  if (!limpo.startsWith('PKDX2:')) throw new Error('codigo');
  const dados = JSON.parse(atob(limpo.slice(6)));
  const mapa = obj => new Map(Object.entries(obj).map(([slot, b64]) => [slot, descompactar(b64)]));
  const lerDatas = obj => Object.fromEntries(Object.entries(obj || {}).map(([slot, texto]) =>
    [slot, Object.fromEntries(texto.split(',').map(par => par.split(':')).map(([n, s]) => [n, parseInt(s, 36) * 1000]))]));
  return { normal: mapa(dados.normal), shiny: mapa(dados.shiny),
    datas: { normal: lerDatas(dados.datas?.normal), shiny: lerDatas(dados.datas?.shiny) } };
}
const avisar = texto => { $('aviso').textContent = texto; };
const totalDe = listas => new Set([...listas.values()].flatMap(s => [...s])).size;

function importar(substituir) {
  let lidos;
  try { lidos = lerCodigo($('codigo').value); }
  catch { return avisar(T('Código inválido. Copie o código inteiro, começando por PKDX.', 'Invalid code. Copy the whole code, starting with PKDX.')); }
  const conta = c => T(`${totalDe(c.normal)} capturados e ${totalDe(c.shiny || new Map())} shiny`, `${totalDe(c.normal)} caught and ${totalDe(c.shiny || new Map())} shiny`);
  if (substituir && !confirm(T(`Trocar suas listas (${conta(colecoes)}) pelas do código`, `Replace your lists (${conta(colecoes)}) with the ones in the code`) + ` (${lidos.shiny ? conta(lidos) : T(`${totalDe(lidos.normal)} capturados; o shiny não muda`, `${totalDe(lidos.normal)} caught; shiny stays as is`)})?`)) return;
  $('desfazer').hidden = true; // o desfazer antigo não vale para as listas novas
  for (const tipo of ['normal', 'shiny']) {
    const novas = lidos[tipo];
    if (!novas) continue;
    const listas = colecoes[tipo];
    if (substituir) { listas.clear(); datas[tipo] = {}; }
    for (const [slot, set] of novas) {
      const tinha = listas.get(slot) || new Set();
      for (const n of set) {
        const nova = lidos.datas?.[tipo][slot]?.[n], atual = datas[tipo][slot]?.[n];
        // Fica a data mais antiga; quem já estava sem data continua sem
        if (nova && (!tinha.has(n) || atual > nova)) (datas[tipo][slot] ||= {})[n] = nova;
      }
      listas.set(slot, new Set([...tinha, ...set]));
    }
    if (!salvar(tipo)) return avisar(T('Não foi possível salvar neste navegador.', 'Could not save in this browser.'));
  }
  atualizar();
  avisar(`${substituir ? T('Listas substituídas', 'Lists replaced') : T('Listas juntadas', 'Lists merged')}. Total: ${totalDe(colecoes.normal)} ${T('capturados', 'caught')}.`);
}

$('copiar').onclick = async () => {
  const campo = $('codigo');
  campo.value = gerarCodigo();
  campo.select();
  let copiou = false;
  try { await navigator.clipboard.writeText(campo.value); copiou = true; }
  catch { copiou = document.execCommand('copy'); }
  avisar(copiou ? T(`Código com todas as listas copiado (${totalDe(colecoes.normal)} capturados).`, `Code with all your lists copied (${totalDe(colecoes.normal)} caught).`) : T('Selecione o código acima e copie.', 'Select the code above and copy it.'));
};
$('juntar').onclick = () => importar(false);
$('substituir').onclick = () => importar(true);
$('baixar').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([gerarCodigo()], { type: 'text/plain' }));
  a.download = 'pokedex-backup.txt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('arquivo').onchange = async () => {
  const arq = $('arquivo').files[0];
  if (!arq) return;
  $('codigo').value = await arq.text();
  $('arquivo').value = '';
  avisar(T('Arquivo carregado. Escolha Juntar ou Substituir.', 'File loaded. Choose Merge or Replace.'));
};
// O app Android (WebView) não baixa nem abre arquivos: lá só o código
if (noApp) $('por-arquivo').hidden = true;

traduzirPagina();
$('versao-app').textContent = VERSAO;
$('idioma').textContent = T('EN', 'PT');
$('idioma').setAttribute('aria-label', T('Switch to English', 'Mudar para português'));
$('idioma').onclick = () => {
  try { localStorage.setItem('pokedex-idioma', T('en', 'pt')); } catch {}
  location.reload();
};
if (!navigator.vibrate) $('vibrar').closest('label').hidden = true;
aplicarDex();
atualizar();


if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
