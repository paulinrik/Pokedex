// Primeiro e último número de cada geração
const GERACOES = [[1,151],[152,251],[252,386],[387,493],[494,649],[650,721],[722,809],[810,905],[906,1025]];
const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
const CHAVE = 'pokedex-capturados';

const $ = id => document.getElementById(id);
const normalizar = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9♀♂]/g, '');

let capturados = new Set();
try { capturados = new Set(JSON.parse(localStorage.getItem(CHAVE)) || []); } catch {}
let aba = 'todos';
let geracao = 0; // 0 = todas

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
  return { num, li, busca: normalizar(nome) };
});
$('lista').append(...itens.map(p => p.li));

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

function atualizar() {
  const termo = normalizar($('busca').value);
  const [ini, fim] = geracao ? GERACOES[geracao - 1] : [1, NOMES.length];
  let visiveis = 0, pegos = 0;
  for (const p of itens) {
    const naGeracao = p.num >= ini && p.num <= fim;
    const pego = capturados.has(p.num);
    if (naGeracao && pego) pegos++;
    const mostrar = naGeracao && p.busca.includes(termo) && (aba === 'todos' || pego);
    p.li.hidden = !mostrar;
    if (mostrar) visiveis++;
  }
  const total = fim - ini + 1;
  $('contador').textContent = `${pegos} de ${total} capturados`;
  $('progresso').style.width = `${pegos / total * 100}%`;
  $('vazio').hidden = visiveis > 0;
  $('vazio').textContent = aba === 'capturados' && !termo ? 'Nenhum capturado aqui ainda.' : 'Nenhum Pokémon encontrado.';
}
atualizar();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
