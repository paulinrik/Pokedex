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
const normalizar = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9♀♂]/g, '');

let capturados = new Set();
try { capturados = new Set(JSON.parse(localStorage.getItem(CHAVE)) || []); } catch {}
let aba = 'todos';
let geracao = 0; // 0 = todas
const config = { dex: '', esconder: false, linha: false, barras: false, evolucao: false, animar: true, vibrar: true, semCaptura: true, miticos: true, gens: GERACOES.map((_, i) => i + 1) };
try { Object.assign(config, JSON.parse(localStorage.getItem(CHAVE_CONFIG))); } catch {}

const DEXES = new Map(JOGOS.flatMap(j => j.dexes.map(d => [d.id, { ...d, jogo: j.jogo }])));
const geracaoDe = num => GERACOES.findIndex(([a, b]) => num >= a && num <= b) + 1;

// Número do Pokémon evoluído -> [de qual evolui, como]
const COMO_EVOLUIU = new Map(Object.entries(EVOLUI).flatMap(([de, lista]) =>
  lista.map(([para, como]) => [para, [Number(de), como]])));

const itens = NOMES.map((nome, i) => {
  const num = i + 1;
  const li = document.createElement('li');
  li.innerHTML = `<button type="button"><img loading="lazy" alt="" src="${SPRITES}${num}.png"><small>#${String(num).padStart(4, '0')}</small><span></span></button>`;
  li.querySelector('span').textContent = nome;
  const botao = li.firstChild;
  if (COMO_EVOLUIU.has(num)) {
    const [de, como] = COMO_EVOLUIU.get(num);
    const linha = document.createElement('em');
    linha.textContent = `De ${NOMES[de - 1]}: ${como}`;
    botao.append(linha);
  }
  botao.setAttribute('aria-pressed', capturados.has(num));
  botao.onclick = () => {
    capturados.has(num) ? capturados.delete(num) : capturados.add(num);
    botao.setAttribute('aria-pressed', capturados.has(num));
    try { localStorage.setItem(CHAVE, JSON.stringify([...capturados])); }
    catch { alert('Não foi possível salvar neste navegador.'); }
    reagir(botao, capturados.has(num));
  };
  const [familia, estagio] = EVOLUCAO[i];
  return { num, li, familia, estagio, gen: geracaoDe(num), busca: normalizar(nome), rotulo: li.querySelector('small') };
});

['Todas', ...GERACOES.map((_, i) => `Gen ${i + 1}`)].forEach((rotulo, i) => {
  const b = document.createElement('button');
  b.textContent = rotulo;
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
  document.querySelectorAll('[data-aba]').forEach(x => x.setAttribute('aria-pressed', x === b));
  scrollTo(0, 0);
  atualizar();
});
$('busca').oninput = () => { scrollTo(0, 0); atualizar(); };

// Números da Pokédex escolhida (número nacional -> número na dex)
let numeros;
let ordenados = [];
function aplicarDex() {
  const dex = DEXES.get(config.dex);
  numeros = new Map(dex ? dex.lista : itens.map(p => [p.num, p.num]));
  ordenados = [...numeros.keys()].map(n => itens[n - 1]);
  $('nome-dex').textContent = dex ? `${dex.jogo} · ${dex.nome}` : '';
  $('nome-dex').hidden = !dex;
}

let ordemNaTela = '';
// Retorno ao marcar/desmarcar: animação e vibração
function reagir(botao, pego) {
  if (config.vibrar) navigator.vibrate?.(pego ? 40 : [20, 60, 20]);
  if (!config.animar) return atualizar();

  const familiaNaBusca = config.linha && normalizar($('busca').value) !== '';
  const vaiSumir = aba === 'capturados' ? !pego : pego && config.esconder && !familiaNaBusca;
  const quadros = vaiSumir
    ? [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.1)', opacity: 1, offset: .35 }, { transform: 'scale(.6)', opacity: 0 }]
    : pego
      ? [{ transform: 'scale(1)' }, { transform: 'scale(1.14)', boxShadow: '0 0 0 6px #1f9d5566' }, { transform: 'scale(1)' }]
      : [{ transform: 'scale(1)' }, { transform: 'scale(.88)' }, { transform: 'scale(1)' }];
  botao.animate(quadros, { duration: 280, easing: 'ease-out' });
  // Se o cartão vai sair da lista, espera a animação terminar
  vaiSumir ? setTimeout(atualizar, 260) : atualizar();
}

const permitido = p => (config.semCaptura || !SEM_CAPTURA.has(p.num)) && (config.miticos || !MITICOS.has(p.num));

function atualizar() {
  const termo = normalizar($('busca').value);
  const emConfig = aba === 'config';
  $('config').hidden = !emConfig;
  $('lista').classList.toggle('com-evolucao', config.evolucao);
  $('lista').hidden = $('busca').hidden = $('geracoes').hidden = emConfig;

  // Linha evolutiva: mostra a família inteira, mesmo fora da geração ou da dex escolhida
  const porFamilia = config.linha && termo !== '';
  const daGeracao = p => !geracao || p.gen === geracao;
  const naDex = ordenados.filter(permitido);
  let candidatos = naDex.filter(p => daGeracao(p) && p.busca.includes(termo));
  if (porFamilia) {
    const familias = new Set(candidatos.map(p => p.familia));
    candidatos = itens.filter(p => permitido(p) && familias.has(p.familia))
      .sort((a, b) => a.familia - b.familia || a.estagio - b.estagio || a.num - b.num);
  }
  const visiveis = candidatos.filter(p => {
    const pego = capturados.has(p.num);
    if (aba === 'capturados') return pego;
    return porFamilia || !(config.esconder && pego);
  });

  // Só reorganiza os cartões quando a ordem muda
  const ordem = visiveis.map(p => p.num).join();
  if (ordem !== ordemNaTela) {
    ordemNaTela = ordem;
    $('lista').replaceChildren(...visiveis.map(p => p.li));
  }
  for (const p of visiveis) {
    const n = numeros.get(p.num);
    p.rotulo.textContent = n === undefined ? 'Fora desta dex'
      : '#' + String(n).padStart(config.dex ? 3 : 4, '0');
  }

  // Contador e barras
  const conta = lista => [lista.filter(p => capturados.has(p.num)).length, lista.length];
  const contabilizados = naDex.filter(p =>
    geracao ? p.gen === geracao : !config.barras || config.gens.includes(p.gen));
  const [pegos, total] = conta(contabilizados);
  $('contador').textContent = `${pegos} de ${total} capturados`;
  $('progresso').style.width = `${total ? pegos / total * 100 : 0}%`;

  $('por-geracao').hidden = !config.barras || emConfig;
  $('por-geracao').replaceChildren(...config.gens.toSorted((a, b) => a - b).flatMap(g => {
    const [p, t] = conta(naDex.filter(x => x.gen === g));
    if (!t) return [];
    const div = document.createElement('div');
    div.innerHTML = `<span>Gen ${g}</span><progress max="${t}" value="${p}"></progress><span>${p}/${t}</span>`;
    return [div];
  }));

  $('vazio').hidden = emConfig || visiveis.length > 0;
  $('vazio').textContent = aba === 'capturados' && !termo ? 'Nenhum capturado aqui ainda.'
    : config.esconder && !termo && total && pegos === total ? 'Tudo capturado por aqui!'
    : 'Nenhum Pokémon encontrado.';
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
function botaoDex(id, titulo, detalhe) {
  const b = document.createElement('button');
  b.type = 'button';
  b.append(Object.assign(document.createElement('strong'), { textContent: titulo }),
    Object.assign(document.createElement('small'), { textContent: detalhe }));
  b.dataset.dex = id;
  b.onclick = () => escolherDex(id);
  return b;
}
function marcarDex() {
  const dex = DEXES.get(config.dex);
  $('dex-atual').textContent = dex ? `${dex.jogo} · ${dex.nome.startsWith('Regional') ? `Regional · ${dex.nome.replace('Regional: ', '')}` : 'National'}` : 'National completa';
  for (const b of $('jogos').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.dex === config.dex);
}

$('jogos').append(botaoDex('', 'National completa', 'Todos os 1025'));
for (let gen = 1; gen <= 9; gen++) {
  const titulo = document.createElement('h2');
  titulo.textContent = `Geração ${gen}`;
  $('jogos').append(titulo);
  for (const j of JOGOS) {
    // Jogo sem tema definido vai para a última geração, com cor neutra
    const [g, cores, mascotes] = TEMAS[j.jogo] || [9, ['#666', '#999'], []];
    if (g !== gen) continue;
    const card = document.createElement('article');
    card.className = 'jogo';
    card.innerHTML = '<div class="faixa"></div><h3></h3><p></p><div class="opcoes"></div>';
    const faixa = card.querySelector('.faixa');
    faixa.style.background = `linear-gradient(115deg, ${cores.join(', ')})`;
    faixa.append(...mascotes.map(n => Object.assign(new Image(), { src: `${SPRITES}${n}.png`, alt: '', loading: 'lazy',
      className: String(n).startsWith('other/') ? 'render' : '' })));
    card.querySelector('h3').textContent = j.jogo;
    card.querySelector('p').textContent = j.dexes.length > 1 ? `Escolha uma das ${j.dexes.length} opções:` : 'Só tem Pokédex regional:';
    card.querySelector('.opcoes').append(...j.dexes.map(d => d.nome.startsWith('Regional')
      ? botaoDex(d.id, 'Regional', `${d.nome.replace('Regional: ', '')} · ${d.lista.length}`)
      : botaoDex(d.id, 'National', `Todos até #${d.lista.length}`)));
    $('jogos').append(card);
  }
}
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

// Backup: código de texto com 1 bit por Pokémon
const PREFIXO = 'PKDX1:';
function gerarCodigo() {
  const bytes = new Uint8Array(Math.ceil(NOMES.length / 8));
  for (const n of capturados) bytes[(n - 1) >> 3] |= 1 << ((n - 1) % 8);
  return PREFIXO + btoa(String.fromCharCode(...bytes));
}
function lerCodigo(texto) {
  const limpo = texto.replace(/\s/g, '');
  if (!limpo.startsWith(PREFIXO)) throw new Error('codigo');
  const bin = atob(limpo.slice(PREFIXO.length));
  if (bin.length !== Math.ceil(NOMES.length / 8)) throw new Error('codigo');
  return NOMES.map((_, i) => i + 1).filter(n => bin.charCodeAt((n - 1) >> 3) & (1 << ((n - 1) % 8)));
}
const avisar = texto => { $('aviso').textContent = texto; };

function importar(substituir, texto = $('codigo').value) {
  let lidos;
  try { lidos = lerCodigo(texto); }
  catch { return avisar('Código inválido. Copie o código inteiro, começando por PKDX1:'); }
  if (substituir && !confirm(`Trocar sua lista (${capturados.size}) pela do código (${lidos.length})?`)) return;
  const antes = capturados.size;
  capturados = new Set(substituir ? lidos : [...capturados, ...lidos]);
  try { localStorage.setItem(CHAVE, JSON.stringify([...capturados])); }
  catch { return avisar('Não foi possível salvar neste navegador.'); }
  for (const p of itens) p.li.firstChild.setAttribute('aria-pressed', capturados.has(p.num));
  atualizar();
  avisar(substituir ? `Lista substituída: ${capturados.size} capturados.`
    : `${capturados.size - antes} novos. Total: ${capturados.size} capturados.`);
}

$('copiar').onclick = async () => {
  const campo = $('codigo');
  campo.value = gerarCodigo();
  campo.select();
  let copiou = false;
  try { await navigator.clipboard.writeText(campo.value); copiou = true; }
  catch { copiou = document.execCommand('copy'); }
  avisar(copiou ? `Código com ${capturados.size} capturados copiado.` : 'Selecione o código acima e copie.');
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
  avisar('Arquivo carregado. Escolha Juntar ou Substituir.');
};
// O app Android (WebView) não baixa nem abre arquivos: lá só o código
if (/; wv\)/.test(navigator.userAgent)) $('por-arquivo').hidden = true;

if (!navigator.vibrate) $('vibrar').closest('label').hidden = true;
aplicarDex();
atualizar();


if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
