// Interface translations. The Pokémon names already use their English names in pokemon.js.
let idioma = 'pt';
try { idioma = localStorage.getItem('pokedex-idioma') === 'en' ? 'en' : 'pt'; } catch {}

const TIPOS_EN = ['Normal', 'Fighting', 'Flying', 'Poison', 'Ground', 'Rock', 'Bug', 'Ghost', 'Steel', 'Fire', 'Water', 'Grass', 'Electric', 'Psychic', 'Ice', 'Dragon', 'Dark', 'Fairy'];

const PT_EN = {
  'EN': 'EN', 'PT': 'PT',
  'Buscar por nome': 'Search by name', 'Tipo': 'Type',
  'Trocar jogo ›': 'Change game ›', 'Ajustes': 'Settings', 'Estatísticas': 'Statistics',
  'Jogo': 'Game', 'Lista': 'Checklist', 'Esconder capturados': 'Hide caught Pokémon',
  'Somem da aba Todos': 'Hide them from the All tab',
  'Linha evolutiva na busca': 'Show evolution line in search',
  'Mostra a família inteira': 'Show the full evolution family',
  'Como evolui': 'Evolution method', 'Nível, item ou troca no cartão': 'Level, item, or trade on the card',
  'Progresso por geração': 'Progress by generation', 'Toque em uma geração para filtrar': 'Select a generation to filter',
  'Ao marcar': 'When checking off', 'Animação': 'Animation', 'Efeito no cartão e confete': 'Card animation and confetti',
  'Vibração': 'Vibration', 'Vibra ao marcar e desmarcar': 'Vibrate when checking or unchecking',
  'O que aparece': 'What to show', 'Sem captura atual': 'Currently unavailable',
  'Victini e Zarude': 'Victini and Zarude', 'Míticos': 'Mythical Pokémon', 'Todos, incluindo Mew': 'All, including Mew',
  'Backup': 'Backup', 'Transferir para outro aparelho': 'Transfer to another device',
  'Copiar meu código': 'Copy my code', 'Juntar com a minha lista': 'Merge with my list',
  'Substituir a minha lista': 'Replace my list', 'Salvar em arquivo': 'Save to file',
  'Abrir arquivo': 'Open file', 'Código de backup': 'Backup code',
  'Sobre': 'About', 'Progresso': 'Progress', 'Jornada': 'Journey', 'Grátis, sem cadastro e sem anúncios. Suas listas ficam só neste aparelho.': 'Free, no account or ads. Your lists stay on this device.',
  'Avisar um erro ou dar uma ideia ↗': 'Report a bug or suggest an idea ↗',
  'Código e instruções ↗': 'Source code and instructions ↗',
  'Projeto de fã, sem ligação com a Nintendo, a Game Freak ou a The Pokémon Company.': 'Fan project, not affiliated with Nintendo, Game Freak, or The Pokémon Company.',
  'Todos': 'All', 'Faltando': 'Missing', 'Capturados': 'Caught', 'Dia': 'Day', 'dia': 'day',
  'Configurações': 'Settings', 'Ajustes ou estatísticas': 'Settings or statistics', 'Regional': 'Regional',
  'Pokédex: ': 'Pokédex: ', 'Trocar': 'Change',
  'Todas': 'All', 'Onde capturar': 'Where to catch',
  'Evolução': 'Evolution', 'Ver na Bulbapedia ↗': 'View on Bulbapedia ↗',
  'Pokémon anterior': 'Previous Pokémon', 'Próximo Pokémon': 'Next Pokémon', 'Fechar': 'Close',
  'Buscar por nome': 'Search by name', 'Versão do jogo': 'Game version',
  'Filtrar por geração': 'Filter by generation', 'Gerações': 'Generations',
  'Animação / Vibração': 'Animation / vibration',
  'Mudar idioma para English': 'Switch language to Portuguese',
  'Mudar idioma para Português': 'Switch language to English'
};

const EN_PT = Object.fromEntries(Object.entries(PT_EN).map(([pt, en]) => [en, pt]));

function tr(portugues, ingles) {
  if (idioma !== 'en') return portugues;
  return ingles ?? PT_EN[portugues] ?? portugues;
}

function aplicarIdioma() {
  document.documentElement.lang = idioma === 'en' ? 'en' : 'pt-BR';
  const mapa = idioma === 'en' ? PT_EN : EN_PT;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nos = [];
  while (walker.nextNode()) nos.push(walker.currentNode);
  for (const no of nos) {
    if (no.parentElement?.closest('script,style')) continue;
    const texto = no.nodeValue;
    const limpo = texto.trim();
    if (!limpo || !mapa[limpo]) continue;
    const inicio = texto.indexOf(limpo), fim = inicio + limpo.length;
    no.nodeValue = texto.slice(0, inicio) + mapa[limpo] + texto.slice(fim);
  }
  for (const el of document.querySelectorAll('[placeholder],[aria-label],[title]')) {
    for (const atributo of ['placeholder','aria-label','title']) {
      const valor = el.getAttribute(atributo);
      if (valor && mapa[valor]) el.setAttribute(atributo, mapa[valor]);
    }
  }
  const botao = document.getElementById('idioma');
  if (botao) {
    botao.textContent = idioma === 'en' ? 'PT' : 'EN';
    botao.setAttribute('aria-label', idioma === 'en' ? 'Switch language to Portuguese' : 'Mudar idioma para English');
    botao.title = botao.getAttribute('aria-label');
  }
}

function mudarIdioma() {
  idioma = idioma === 'en' ? 'pt' : 'en';
  try { localStorage.setItem('pokedex-idioma', idioma); } catch {}
  aplicarIdioma();
  dispatchEvent(new CustomEvent('idioma-alterado'));
}

document.getElementById('idioma')?.addEventListener('click', mudarIdioma);
aplicarIdioma();

function traduzirMetodo(texto) {
  if (idioma !== 'en') return texto;
  return texto
    .replaceAll('subir de nível', 'level up')
    .replaceAll('subindo de nível', 'leveling up')
    .replaceAll('nível', 'level')
    .replaceAll('usar ', 'use ')
    .replaceAll('troca', 'trade')
    .replaceAll('amizade alta', 'high friendship')
    .replaceAll('amizade', 'friendship')
    .replaceAll('durante o dia', 'during the day')
    .replaceAll('durante a noite', 'during the night')
    .replaceAll('à noite', 'at night')
    .replaceAll('de dia', 'during the day')
    .replaceAll('de noite', 'at night')
    .replaceAll('com ', 'with ')
    .replaceAll('na forma de ', 'in its ')
    .replaceAll('forma de Alola', 'Alolan form')
    .replaceAll('forma de Galar', 'Galarian form')
    .replaceAll('forma de Hisui', 'Hisuian form');
}
