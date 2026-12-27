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
const config = { dex: '', esconder: false, linha: false, barras: false, semCaptura: true, miticos: true, gens: GERACOES.map((_, i) => i + 1) };
try { Object.assign(config, JSON.parse(localStorage.getItem(CHAVE_CONFIG))); } catch {}

const DEXES = new Map(JOGOS.flatMap(j => j.dexes.map(d => [d.id, { ...d, jogo: j.jogo }])));
const geracaoDe = num => GERACOES.findIndex(([a, b]) => num >= a && num <= b) + 1;

const itens = NOMES.map((nome, i) => {
  const num = i + 1;
  const li = document.createElement('li');
  li.innerHTML = `<button type="button"><img loading="lazy" alt="" src="${SPRITES}${num}.png"><small>#${String(num).padStart(4, '0')}</small><span></span></button>`;
  li.querySelector('span').textContent = nome;
  const botao = li.firstChild;
  botao.setAttribute('aria-pressed', capturados.has(num));
  botao.onclick = () => {
    capturados.has(num) ? capturados.delete(num) : capturados.add(num);
    botao.setAttribute('aria-pressed', capturados.has(num));
    try { localStorage.setItem(CHAVE, JSON.stringify([...capturados])); }
    catch { alert('Não foi possível salvar neste navegador.'); }
    atualizar();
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
const permitido = p => (config.semCaptura || !SEM_CAPTURA.has(p.num)) && (config.miticos || !MITICOS.has(p.num));

function atualizar() {
  const termo = normalizar($('busca').value);
  const emConfig = aba === 'config';
  $('config').hidden = !emConfig;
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
for (const j of JOGOS) {
  const grupo = document.createElement('optgroup');
  grupo.label = j.jogo;
  grupo.append(...j.dexes.map(d => new Option(`${d.nome} · ${j.jogo}`, d.id)));
  $('dex').append(grupo);
}
if (!DEXES.has(config.dex)) config.dex = '';
$('dex').value = config.dex;
$('dex').onchange = () => { config.dex = $('dex').value; aplicarDex(); salvarConfig(); };
for (const id of ['esconder', 'linha', 'barras', 'semCaptura', 'miticos']) {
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
aplicarDex();
atualizar();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
