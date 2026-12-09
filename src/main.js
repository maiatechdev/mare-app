import './styles.css';
import { ic } from './lib/icones.js';
import { store } from './lib/store.js';
import { montarPescador } from './screens/pescador.js';
import { montarMapa, mostrarMapa, focarPonto } from './screens/mapa.js';
import { montarGestor, selecionarPonto } from './screens/gestor.js';
import { montarEmpresa } from './screens/empresa.js';
import { prepararDemo, iniciarDemo, demoRodando, encerrar } from './demo.js';

const TELAS = ['pescador', 'mapa', 'gestor', 'empresa'];
const ICONES = { pescador: ic.conversa, mapa: ic.mapa, gestor: ic.gestor, empresa: ic.empresa };
const abas = [...document.querySelectorAll('.abas a')];
abas.forEach((a) => { a.querySelector('.abas-ic').innerHTML = ICONES[a.dataset.tela]; });

let atual = null;
function irPara(tela, { daDemo = false } = {}) {
  if (!TELAS.includes(tela)) tela = 'pescador';
  if (!daDemo && demoRodando()) encerrar();
  atual = tela;
  TELAS.forEach((t) => { document.getElementById(`tela-${t}`).hidden = t !== tela; });
  abas.forEach((a) => {
    const sim = a.dataset.tela === tela;
    if (sim) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    if (sim) a.querySelector('.ponto-novo')?.remove();
  });
  if (location.hash !== `#${tela}`) history.replaceState(null, '', `#${tela}`);
  if (tela === 'mapa') mostrarMapa();
}

montarPescador(document.getElementById('tela-pescador'), { aoIniciarDemo: () => iniciarDemo() });
montarMapa(document.getElementById('tela-mapa'));
montarGestor(document.getElementById('tela-gestor'), {
  aoVerNoMapa: (id) => { irPara('mapa'); focarPonto(id); },
});
montarEmpresa(document.getElementById('tela-empresa'));
prepararDemo(irPara);

abas.forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  irPara(a.dataset.tela);
  window.scrollTo({ top: 0 });
}));
window.addEventListener('hashchange', () => irPara(location.hash.slice(1)));

// Link do balão do mapa leva ao ponto no painel do gestor.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-ponto]');
  if (!a) return;
  e.preventDefault();
  selecionarPonto(+a.dataset.ponto);
  irPara('gestor');
  window.scrollTo({ top: 0 });
});

// Ponto vermelho nas abas que mudaram durante a demo e ainda não foram vistas.
store.ouvir((_, motivo) => {
  const marcar = { alerta: ['gestor'], recuo: ['mapa', 'empresa'] }[motivo] || [];
  marcar.forEach((t) => {
    const a = abas.find((x) => x.dataset.tela === t);
    if (t !== atual && !a.querySelector('.ponto-novo')) a.insertAdjacentHTML('beforeend', '<span class="ponto-novo" aria-hidden="true"></span>');
  });
  if (motivo === 'reiniciar') abas.forEach((a) => a.querySelector('.ponto-novo')?.remove());
});

irPara(location.hash.slice(1) || 'pescador');
if (new URLSearchParams(location.search).has('demo')) iniciarDemo();
