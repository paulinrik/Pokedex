// Aba de estatísticas (dentro dos Ajustes). Usa os dados e funções do app.js.
let subaba = 'ajustes';
let escopo = null; // { dex, versao } mostrado nas estatísticas
let periodo = 'dia';

const diaDe = ms => { const d = new Date(ms); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; };
const dataDoDia = dia => new Date(dia * 864e5).toLocaleDateString(idioma === 'en' ? 'en-US' : 'pt-BR', { timeZone: 'UTC' });
const plural = (n, um, varios) => { const palavra = idioma === 'en' ? ({dia:'day',dias:'days',mês:'month',meses:'months'}[n === 1 ? um : varios] || (n === 1 ? um : varios)) : (n === 1 ? um : varios); return `${n} ${palavra}`; };
const criar = (tag, props = {}, ...filhos) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...filhos);
  return el;
};

// Números que uma Pokédex (e versão) exige, respeitando os Ajustes "O que aparece"
function exigidos(dexId, versao) {
  const dex = DEXES.get(dexId);
  const nums = dex ? dex.lista.map(([n]) => n) : NOMES.map((_, i) => i + 1);
  const fora = dex && AUSENTES[dex.jogo]?.[versao];
  return nums.filter(n => !fora?.includes(n) && (config.semCaptura || !SEM_CAPTURA.has(n)) && (config.miticos || !MITICOS.has(n)));
}

// Número -> data da captura (0 = marcado antes de o app guardar datas)
function capturasDe(dexId) {
  const jogo = DEXES.get(dexId)?.jogo, tipo = tipoColecao(), mapa = new Map();
  for (const [slot, set] of colecoes[tipo]) {
    if (jogo && !slot.startsWith(`${jogo}|`)) continue;
    for (const n of set) {
      const quando = datas[tipo]?.[slot]?.[n] || 0, antes = mapa.get(n);
      // Sem data é anterior a qualquer data registrada
      mapa.set(n, antes === undefined ? quando : Math.min(antes, quando));
    }
  }
  return mapa;
}

function resumo(dexId, versao) {
  const nums = exigidos(dexId, versao), capturas = capturasDe(dexId);
  const pegos = nums.filter(n => capturas.has(n));
  const quando = pegos.map(n => capturas.get(n));
  const comData = quando.filter(Boolean).sort((a, b) => a - b);
  const semData = quando.length - comData.length;
  const completa = nums.length > 0 && pegos.length === nums.length;
  const inicio = !semData && comData.length ? comData[0] : 0;
  const fim = completa && comData.length ? comData.at(-1) : 0;
  return { nums, capturas, total: nums.length, pegos: pegos.length, comData, semData, completa, inicio, fim,
    porcento: nums.length ? Math.floor(pegos.length / nums.length * 100) : 0 };
}

const nomeDex = d => d ? `${d.jogo} · ${d.nome.replace('Regional: ', tr('Regional: ', 'Regional '))}` : tr('National completa', 'Full National Dex');
const textoConclusao = r => {
  if (!r.fim) return tr('completada antes de o app guardar datas', 'completed before the app began recording dates');
  if (!r.inicio) return idioma === 'en' ? 'on ' + dataDoDia(diaDe(r.fim)) : 'em ' + dataDoDia(diaDe(r.fim));
  const dias = diaDe(r.fim) - diaDe(r.inicio);
  if (idioma === 'en') return (dias ? 'in ' + plural(dias, 'dia', 'dias') : 'on the same day') + ' (' + dataDoDia(diaDe(r.inicio)) + ' to ' + dataDoDia(diaDe(r.fim)) + ')';
  return (dias ? 'em ' + plural(dias, 'dia', 'dias') : 'no mesmo dia') + ' (' + dataDoDia(diaDe(r.inicio)) + ' a ' + dataDoDia(diaDe(r.fim)) + ')';
};

// Quantidade de capturas em cada dia, semana, mês ou ano
function serie(comData, tipo) {
  const chave = ms => {
    const d = new Date(ms);
    if (tipo === 'ano') return d.getFullYear();
    if (tipo === 'mes') return d.getFullYear() * 12 + d.getMonth();
    const dia = diaDe(ms);
    return tipo === 'dia' ? dia : Math.floor((dia + 3) / 7); // semanas começam na segunda
  };
  const conta = new Map();
  for (const ms of comData) conta.set(chave(ms), (conta.get(chave(ms)) || 0) + 1);
  const hoje = chave(Date.now());
  const quantos = { dia: 14, semana: 12, mes: 12, ano: 5 }[tipo];
  return Array.from({ length: quantos }, (_, i) => {
    const k = hoje - quantos + 1 + i;
    const curto = dia => dataDoDia(dia).slice(0, 5);
    const rotulo = tipo === 'ano' ? String(k)
      : tipo === 'mes' ? `${['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][((k % 12) + 12) % 12]}/${String(Math.floor(k / 12)).slice(2)}`
      : tipo === 'semana' ? `${tr('semana de', 'week of')} ${curto(k * 7 - 3)}` : curto(k);
    return { rotulo, n: conta.get(k) || 0 };
  });
}

function sequencias(comData) {
  const dias = [...new Set(comData.map(diaDe))];
  const porDia = new Map();
  for (const ms of comData) porDia.set(diaDe(ms), (porDia.get(diaDe(ms)) || 0) + 1);
  let melhor = 0, atual = 0;
  dias.forEach((d, i) => { atual = i && d === dias[i - 1] + 1 ? atual + 1 : 1; melhor = Math.max(melhor, atual); });
  // A sequência continua valendo se a última captura foi hoje ou ontem
  if (!dias.length || diaDe(Date.now()) - dias.at(-1) > 1) atual = 0;
  const recorde = [...porDia].sort((a, b) => b[1] - a[1])[0];
  return { dias: dias.length, melhor, atual, recorde };
}

const bloco = (titulo, ...filhos) => criar('section', { className: 'quadro' }, criar('h3', { textContent: titulo }), ...filhos);
const numeroGrande = (valor, legenda) => criar('div', {}, criar('strong', { textContent: valor }), criar('small', { textContent: legenda }));
const linhaDado = (nome, valor) => criar('li', {}, criar('span', { textContent: nome }), criar('b', { textContent: valor }));
const linhaBarra = (nome, n, total, valor = `${n}/${total}`) => {
  const barra = criar('i', {}, criar('i'));
  barra.firstChild.style.width = `${total ? n / total * 100 : 0}%`;
  return criar('li', { className: 'com-barra' }, criar('span', { textContent: nome }), criar('b', { textContent: valor }), barra);
};

// Mesmo seletor com cartões dos Ajustes, mas só muda o que as estatísticas mostram
let seletorEstat;
function verNasEstatisticas(dex, versao) {
  escopo = { dex, versao };
  seletorEstat.open = false;
  mostrarEstatisticas();
  scrollTo(0, 0);
}
const verDex = id => verNasEstatisticas(id, 'ambos');
const verVersao = (jogo, v) => verNasEstatisticas(
  DEXES.get(escopo.dex)?.jogo === jogo ? escopo.dex : JOGOS.find(j => j.jogo === jogo).dexes[0].id, v);

function seletores() {
  if (!seletorEstat) {
    const grade = criar('div', { className: 'jogos' });
    montarCartoes(grade, verDex);
    seletorEstat = criar('details', { className: 'seletor' },
      criar('summary', {}, tr('Pokédex: ', 'Pokédex: '), criar('strong'), criar('span', { textContent: 'Trocar' })), grade);
  }
  seletorEstat.querySelector('strong').textContent = tituloDex(escopo.dex);
  const jogo = DEXES.get(escopo.dex)?.jogo;
  pintarCartoes(seletorEstat, escopo.dex, j => j === jogo ? escopo.versao : '', verVersao);
  const caixa = criar('div', { className: 'seletores' }, seletorEstat);
  if (VERSOES[jogo]) caixa.append(criar('div', { className: 'chips segmentos' }, ...botoesVersao(jogo, escopo.versao, verVersao)));
  return caixa;
}

function quadroPeriodos(r) {
  const atuais = ['dia', 'semana', 'mes', 'ano'].map(t => serie(r.comData, t).at(-1).n);
  const dados = serie(r.comData, periodo), maior = Math.max(1, ...dados.map(d => d.n));
  const botoes = criar('div', { className: 'chips segmentos' }, ...[['dia', tr('Dia', 'Day')], ['semana', tr('Semana', 'Week')], ['mes', tr('Mês', 'Month')], ['ano', tr('Ano', 'Year')]].map(([id, texto]) => {
    const b = criar('button', { type: 'button', textContent: texto, onclick: () => { periodo = id; mostrarEstatisticas(); } });
    b.setAttribute('aria-pressed', periodo === id);
    return b;
  }));
  const lista = criar('ul', { className: 'grafico' }, ...dados.map(d => linhaBarra(d.rotulo, d.n, maior, d.n)).reverse());
  return bloco(tr('Capturas por período', 'Catches over time'),
    criar('div', { className: 'numeros-est quatro' }, ...[tr('Hoje', 'Today'), tr('Semana', 'Week'), tr('Mês', 'Month'), tr('Ano', 'Year')].map((t, i) => numeroGrande(atuais[i], t))),
    botoes, lista);
}

function quadroJornada(r) {
  const s = sequencias(r.comData), hoje = diaDe(Date.now());
  const itensLista = [];
  const antiga = tr('antes do registro de datas', 'before date tracking began');
  if (r.pegos) itensLista.push(linhaDado(tr('Primeira captura', 'First catch'), r.inicio ? dataDoDia(diaDe(r.inicio)) : antiga));
  if (r.comData.length) itensLista.push(linhaDado(tr('Última captura', 'Latest catch'), dataDoDia(diaDe(r.comData.at(-1)))));
  if (r.completa) {
    itensLista.push(linhaDado(tr('Concluída em', 'Completed on'), r.fim ? dataDoDia(diaDe(r.fim)) : antiga));
    if (r.fim && r.inicio) itensLista.push(linhaDado(tr('Da primeira à conclusão', 'Time to completion'), plural(diaDe(r.fim) - diaDe(r.inicio), 'dia', 'dias')));
  } else if (r.inicio) {
    itensLista.push(linhaDado(tr('Dias desde a primeira', 'Days since first catch'), plural(hoje - diaDe(r.inicio), 'dia', 'dias')));
  }
  if (s.dias) {
    itensLista.push(linhaDado(tr('Dias com captura', 'Days with catches'), s.dias),
      linhaDado(tr('Média por dia com captura', 'Average catches per active day'), (r.comData.length / s.dias).toLocaleString('pt-BR', { maximumFractionDigits: 1 })),
      linhaDado(tr('Recorde em um dia', 'Most catches in one day'), `${s.recorde[1]} (${dataDoDia(s.recorde[0])})`),
      linhaDado(tr('Sequência atual', 'Current streak'), plural(s.atual, 'dia', 'dias')),
      linhaDado(tr('Maior sequência', 'Longest streak'), plural(s.melhor, 'dia', 'dias')));
    // Previsão pelo ritmo dos últimos 30 dias
    const recentes = r.comData.filter(ms => hoje - diaDe(ms) < 30);
    if (!r.completa && recentes.length) {
      const janela = Math.min(30, hoje - diaDe(r.comData[0]) + 1);
      const faltam = Math.ceil((r.total - r.pegos) / (recentes.length / janela));
      if (janela >= 3 && faltam < 3650) itensLista.push(linhaDado(tr('No ritmo atual, completa em', 'At this pace, complete in'), `~${plural(faltam, 'dia', 'dias')}`));
    }
  }
  return bloco('Jornada', itensLista.length ? criar('ul', { className: 'dados' }, ...itensLista)
    : criar('p', { textContent: tr('Nenhum Pokémon capturado nesta Pokédex ainda.', 'No Pokémon caught in this Pokédex yet.') }));
}

function quadroGeracoes(r) {
  return bloco(tr('Por geração', 'By generation'), criar('ul', {}, ...GERACOES.flatMap((_, i) => {
    const nums = r.nums.filter(n => geracaoDe(n) === i + 1);
    return nums.length ? [linhaBarra(`Gen ${i + 1}`, nums.filter(n => r.capturas.has(n)).length, nums.length)] : [];
  })));
}

function quadroTipos(r) {
  const linhas = NOMES_TIPOS.map((nome, i) => {
    const nums = r.nums.filter(n => TIPOS[n - 1].includes(i + 1));
    return { nome, n: nums.filter(n => r.capturas.has(n)).length, total: nums.length };
  }).filter(t => t.total).sort((a, b) => b.n / b.total - a.n / a.total || b.n - a.n);
  const caixa = criar('details', { className: 'quadro' }, criar('summary', { textContent: tr('Por tipo', 'By type') }),
    criar('ul', {}, ...linhas.map(t => linhaBarra(t.nome, t.n, t.total))));
  caixa.open = tiposAbertos;
  caixa.ontoggle = () => { tiposAbertos = caixa.open; };
  return caixa;
}
let tiposAbertos = false;

// Todas as Pokédex: concluídas e as mais adiantadas
function quadrosGerais() {
  const todas = [{ nome: 'National completa', r: resumo('', 'ambos') }];
  const concluidas = [], andamento = [];
  for (const [id, d] of DEXES) todas.push({ nome: nomeDex(d), r: resumo(id, 'ambos'), d, id });
  for (const x of todas) {
    if (x.r.completa) { concluidas.push(x); continue; }
    if (x.r.pegos) andamento.push(x);
    for (const v of VERSOES[x.d?.jogo] || []) {
      const r = resumo(x.id, v);
      if (r.completa) concluidas.push({ nome: `${x.nome} (${v})`, r, versao: true });
    }
  }
  const inteiras = concluidas.filter(x => !x.versao).length;
  andamento.sort((a, b) => b.r.porcento - a.r.porcento || b.r.pegos - a.r.pegos);
  return [
    bloco(tr('Pokédex completas', 'Completed Pokédexes'),
      criar('div', { className: 'numeros-est' }, numeroGrande(`${inteiras}/${todas.length}`, tr('Pokédex concluídas', 'Pokédexes completed'))),
      concluidas.length
        ? criar('ul', { className: 'concluidas' }, ...concluidas.map(x => criar('li', {}, criar('b', { textContent: `🏆 ${x.nome}` }), criar('small', { textContent: textoConclusao(x.r) }))))
        : criar('p', { textContent: tr('Nenhuma ainda. As mais adiantadas aparecem abaixo.', 'None yet. Your closest completions are below.') })),
    ...(andamento.length ? [bloco(tr('Mais perto de completar', 'Closest to completion'),
      criar('ul', {}, ...andamento.slice(0, 5).map(x => linhaBarra(x.nome, x.r.pegos, x.r.total))))] : []),
  ];
}

function mostrarEstatisticas() {
  const dex = DEXES.get(config.dex);
  escopo ||= { dex: config.dex, versao: dex ? versaoDe(dex.jogo) : 'ambos' };
  const r = resumo(escopo.dex, escopo.versao);
  const partes = [seletores()];
  if (config.shiny) partes.push(criar('p', { className: 'nota', textContent: tr('✨ Mostrando as listas shiny.', '✨ Showing shiny lists.') }));
  partes.push(bloco('Progresso', criar('div', { className: 'numeros-est' },
    numeroGrande(r.pegos, tr('capturados', 'caught')), numeroGrande(r.total - r.pegos, tr('faltando', 'missing')),
    numeroGrande(r.pegos && !r.porcento ? '<1%' : `${r.porcento}%`, r.completa ? tr('completa 🏆', 'complete 🏆') : `${tr('de', 'of')} ${r.total}`))));
  if (r.semData) partes.push(criar('p', { className: 'nota',
    textContent: tr(`${plural(r.semData, 'captura foi marcada', 'capturas foram marcadas')} antes de o app guardar datas: ${r.semData === 1 ? 'conta' : 'contam'} no total, mas não nos períodos.`, `${plural(r.semData, 'catch was checked', 'catches were checked')} before the app began recording dates. They count toward your total, but not in the time-based stats.`) }));
  partes.push(quadroPeriodos(r), quadroJornada(r), quadroGeracoes(r), quadroTipos(r), ...quadrosGerais());
  // Guarda a posição: trocar o conteúdo não pode jogar a tela para o topo
  const y = scrollY;
  $('estat').replaceChildren(...partes);
  scrollTo(0, y);
}
