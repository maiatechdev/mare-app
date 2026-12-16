// Abertura: a praia monta, a placa se finca na areia e, quando os dados chegam, a maré sobe e
// lava a tela. A marcação e o CSS ficam no index.html, para aparecer antes do app carregar.
// Um toque pula a espera; aparece uma vez por sessão.
const MINIMO_MS = 2300;   // tempo da entrada (praia, placa, letras)
const SUBIDA_MS = 1150;   // a maré cruzando a tela

let pronto = false;
let pulou = false;
let fechando = false;

const raiz = document.documentElement;
const el = document.getElementById('abertura');
const mare = document.getElementById('abMare');
const ativa = el && !raiz.classList.contains('sem-abertura');
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (ativa) el.addEventListener('click', () => { pulou = true; tentar(); });

// Chamado pelo main.js quando o app montou (ou quando a carga falhou).
export function fecharAbertura() {
  pronto = true;
  tentar();
}

function tentar() {
  if (!ativa) { limpar(); return; }
  if (!pronto || fechando) return;
  const falta = pulou || reduzido ? 0 : MINIMO_MS - performance.now();
  if (falta > 0) { setTimeout(tentar, falta); return; }
  fechando = true;
  try { sessionStorage.setItem('mare.abertura', '1'); } catch { /* sem armazenamento, a abertura volta na próxima visita */ }
  if (reduzido) {
    el.style.opacity = '0';
    setTimeout(limpar, 260);
    return;
  }
  el.classList.add('saindo');
  mare.classList.add('subindo');
  // No meio da subida a água cobre a tela inteira: troca a praia pelo app por baixo.
  setTimeout(() => { el.remove(); raiz.classList.remove('abrindo'); }, SUBIDA_MS / 2);
  setTimeout(limpar, SUBIDA_MS + 50);
}

function limpar() {
  el?.remove();
  mare?.remove();
  raiz.classList.remove('abrindo');
}
