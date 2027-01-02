// Confere se os arquivos de dados estão coerentes entre si: node testes/dados.js
const fs = require('fs'), path = require('path'), vm = require('vm');
process.chdir(path.join(__dirname, '..'));
const ler = f => fs.readFileSync(f, 'utf8');
const c = vm.createContext({});
for (const f of ['pokemon.js', 'evolucoes.js', 'exclusivos.js', 'tipos.js', 'data.js']) vm.runInContext(ler(f), c);
const app = ler('app.js');
for (const nome of ['VERSOES', 'TEMAS']) vm.runInContext(app.match(new RegExp(`const ${nome} = \\{[\\s\\S]*?\\n\\};`))[0], c);
const { NOMES, TIPOS, EVOLUCAO, JOGOS, VERSOES, TEMAS, AUSENTES } = vm.runInContext('({ NOMES, TIPOS, EVOLUCAO, JOGOS, VERSOES, TEMAS, AUSENTES })', c);
const locais = JSON.parse(ler('locais.json'));

const erros = [];
const conferir = (ok, msg) => { if (!ok) erros.push(msg); };
const valido = n => Number.isInteger(n) && n >= 1 && n <= NOMES.length;

conferir(NOMES.length === 1025 && new Set(NOMES).size === 1025, 'Devem existir 1025 nomes, sem repetição');
conferir(TIPOS.length === NOMES.length && TIPOS.every(t => t.length && t.every(x => x >= 1 && x <= 18)), 'Tipos incompletos ou inválidos');
conferir(EVOLUCAO.length === NOMES.length, 'Evoluções incompletas');

const jogos = new Set(JOGOS.map(j => j.jogo)), ids = new Set();
for (const j of JOGOS) {
  conferir(TEMAS[j.jogo], `Jogo sem tema: ${j.jogo}`);
  for (const d of j.dexes) {
    const nums = d.lista.map(([n]) => n);
    conferir(!ids.has(d.id), `Pokédex repetida: ${d.id}`);
    ids.add(d.id);
    conferir(nums.length && nums.every(valido), `Número inválido em ${d.id}`);
    conferir(new Set(nums).size === nums.length, `Pokémon repetido em ${d.id}`);
  }
}
for (const jogo in VERSOES) conferir(jogos.has(jogo), `Versões de um jogo que não existe: ${jogo}`);
for (const [jogo, porVersao] of Object.entries(AUSENTES)) {
  for (const v in porVersao) {
    conferir(VERSOES[jogo]?.includes(v), `Exclusivos de versão desconhecida: ${jogo} ${v}`);
    conferir(porVersao[v].every(valido), `Número inválido nos exclusivos de ${v}`);
  }
  const listas = Object.values(porVersao);
  if (listas.length > 1) {
    const emTodas = listas[0].filter(n => listas.every(l => l.includes(n)));
    conferir(!emTodas.length, `${jogo}: ausentes em todas as versões: ${emTodas}`);
  }
}
for (const jogo in locais) {
  conferir(jogos.has(jogo), `Locais de um jogo que não existe: ${jogo}`);
  conferir(Object.keys(locais[jogo]).every(n => valido(Number(n))), `Número inválido nos locais de ${jogo}`);
}

const [evo, evoEn] = vm.runInContext('[EVOLUI, EVOLUI_EN]', c);
conferir(JSON.stringify(Object.entries(evo).map(([de, l]) => [de, l.map(x => x[0])])) === JSON.stringify(Object.entries(evoEn).map(([de, l]) => [de, l.map(x => x[0])])), 'Evoluções em inglês diferentes das em português');

const metodos = new Set([...app.match(/const METODOS = \{.*\};/)[0].matchAll(/(\d+):\[/g)].map(m => Number(m[1])));
conferir(Object.values(locais).every(j => Object.values(j).every(l => l.every(([, vs, ms, min, max]) => vs.length && ms.length && ms.every(m => metodos.has(m)) && min <= max))), 'Local sem método conhecido ou com nível inválido');

const versaoApk = ler('instalar/fontes/android/AndroidManifest.xml').match(/versionName="([^"]+)"/)[1];
conferir(app.includes(`const VERSAO = '${versaoApk}'`), `VERSAO do app.js diferente do APK (${versaoApk})`);
conferir(ler('README.md').includes(`**${versaoApk}**`), `README não cita a versão ${versaoApk}`);
conferir(ler('CHANGELOG.md').includes(`APK ${versaoApk}`), `CHANGELOG não cita a versão ${versaoApk}`);

if (erros.length) {
  console.error(erros.join('\n'));
  process.exit(1);
}
console.log(`Dados conferidos: ${NOMES.length} Pokémon, ${ids.size} Pokédex.`);
