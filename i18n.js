// Idioma do app: o escolhido no botão do topo; senão, o do aparelho.
// Português para quem usa português; inglês para os demais.
const IDIOMA = (() => {
  try {
    const salvo = localStorage.getItem('pokedex-idioma');
    if (salvo === 'pt' || salvo === 'en') return salvo;
  } catch {}
  return (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'en';
})();
const T = (pt, en) => IDIOMA === 'en' ? en : pt;
const LOCALE = T('pt-BR', 'en-US');

// O HTML está em português; em inglês, troca pelos textos dos atributos data-en*
function traduzirPagina() {
  if (IDIOMA !== 'en') return;
  document.documentElement.lang = 'en';
  for (const el of document.querySelectorAll('[data-en]')) el.textContent = el.dataset.en;
  for (const el of document.querySelectorAll('[data-en-label]')) el.setAttribute('aria-label', el.dataset.enLabel);
  for (const el of document.querySelectorAll('[data-en-placeholder]')) el.placeholder = el.dataset.enPlaceholder;
}
