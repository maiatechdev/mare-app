// O app depois que os dados chegaram: navegação entre as telas, acesso às abas Gestor e
// Empresa e a demo guiada. Importado pelo main.js.
import { ic } from './lib/icones.js';
import { store } from './lib/store.js';
import { SIMULADA, carregado } from './data/index.js';
import { definirSessaoInicial, ouvirSessao, entrarNaDemonstracao, sessao } from './lib/sessao.js';
import { montarPescador } from './screens/pescador.js';
import { montarMapa, mostrarMapa, focarPonto } from './screens/mapa.js';
import { montarGestor, selecionarPonto } from './screens/gestor.js';
import { montarEmpresa } from './screens/empresa.js';
import { telaEntrar, barraSessao } from './screens/entrar.js';
import { prepararDemo, iniciarDemo, demoRodando, encerrar } from './demo.js';
import { PROXIMA, dataCurta } from './lib/modelo.js';

const TELAS = ['pescador', 'mapa', 'gestor', 'empresa'];
const ICONES = { pescador: ic.conversa, mapa: ic.mapa, gestor: ic.gestor, empresa: ic.empresa };
const abas = [...document.querySelectorAll('.abas a')];
let atual = null;

// Abas que pedem sessão: cada uma tem a faixa da sessão, a tela Entrar e o conteúdo.
const RESTRITAS = {
  gestor: { montar: (el) => montarGestor(el, { aoVerNoMapa: (id) => { irPara('mapa'); focarPonto(id); } }), tem: () => carregado.gestor },
  empresa: { montar: (el) => montarEmpresa(el), tem: () => carregado.empresa && carregado.territoriosDaEmpresa.length > 0 },
};
const partes = {};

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

function prepararRestritas() {
  Object.keys(RESTRITAS).forEach((papel) => {
    const secao = document.getElementById(`tela-${papel}`);
    secao.innerHTML = '<div data-barra hidden></div><div data-entrar></div><div data-conteudo></div>';
    partes[papel] = {
      secao,
      barra: secao.querySelector('[data-barra]'),
      entrar: secao.querySelector('[data-entrar]'),
      conteudo: secao.querySelector('[data-conteudo]'),
      montado: false,
    };
  });
}

// Mostra o conteúdo da aba se os dados dela já chegaram; senão, a tela Entrar.
function atualizarAcesso() {
  Object.entries(RESTRITAS).forEach(([papel, r]) => {
    const p = partes[papel];
    const liberada = r.tem();
    if (liberada && !p.montado) { r.montar(p.conteudo); p.montado = true; }
    p.conteudo.hidden = !liberada;
    p.entrar.hidden = liberada;
    if (!liberada) {
      const semTerritorio = papel === 'empresa' && sessao.atual?.papel === 'empresa' && carregado.empresa;
      telaEntrar(p.entrar, papel, { semTerritorio, aoEntrar: (papelDaConta) => irPara(papelDaConta) });
    } else {
      p.entrar.innerHTML = '';
    }
    p.secao.setAttribute('aria-labelledby', liberada ? `titulo-${papel}` : `titulo-entrar-${papel}`);
    if (!SIMULADA) barraSessao(p.barra);
  });
}

export function iniciar(sessaoInicial) {
  definirSessaoInicial(sessaoInicial);
  abas.forEach((a) => { a.querySelector('.abas-ic').innerHTML = ICONES[a.dataset.tela]; });

  montarPescador(document.getElementById('tela-pescador'), { aoIniciarDemo: () => iniciarDemo() });
  montarMapa(document.getElementById('tela-mapa'));
  prepararRestritas();
  atualizarAcesso();
  ouvirSessao(() => atualizarAcesso());

  // Apresentar: com a API, entra antes com as contas de demonstração do gestor e da empresa.
  prepararDemo(irPara, {
    preparar: SIMULADA ? null : () => entrarNaDemonstracao().then((r) => { atualizarAcesso(); return r; }),
  });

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

  // Cabeçalho: próxima maré grande e a folha "Sobre esta versão".
  document.getElementById('mareChip').innerHTML = `${ic.onda}<span>Maré grande <b>${dataCurta(PROXIMA.data)}</b> · ${PROXIMA.preamar.replace(':', 'h')}</span>`;
  const sobre = document.getElementById('sobre');
  document.getElementById('botaoSobre').innerHTML = ic.info;
  document.getElementById('sobreFechar').innerHTML = ic.fechar;
  document.getElementById('botaoSobre').addEventListener('click', () => { if (demoRodando()) encerrar(); sobre.showModal(); });
  ['sobreFechar', 'sobreOk'].forEach((id) => document.getElementById(id).addEventListener('click', () => sobre.close()));
  sobre.addEventListener('click', (e) => { if (e.target === sobre) sobre.close(); });

  irPara(location.hash.slice(1) || 'pescador');
  if (new URLSearchParams(location.search).has('demo')) iniciarDemo();
}
