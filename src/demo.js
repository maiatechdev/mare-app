// Modo demo: encadeia as quatro telas em cerca de 40 segundos, sem digitar nada.
// Só dispara ações no store e nas telas; pode ser pausado, encerrado e repetido.
import { store } from './lib/store.js';
import { demo, redeSegura, pontos } from './data/index.js';

const PONTO = pontos.find((p) => p.id === demo.ponto);
import { pontuar, PROXIMA, dataCurta, T1 } from './lib/modelo.js';
import { ic } from './lib/icones.js';
import * as pesc from './screens/pescador.js';
import { focarPonto } from './screens/mapa.js';
import { selecionarPonto } from './screens/gestor.js';

const PASSOS = [
  ['Relato', 'Seu Jorge, pescador da Pituba, manda áudio, foto e localização.'],
  ['Nota de confiança', 'O agente cruza o relato com maré, ondas, vizinhos e histórico. A bandeira sobe com a nota.'],
  ['Mapa público', 'O ponto entra no mapa real da orla de Salvador, sem o nome de quem relatou.'],
  ['Painel do gestor', 'Prefeituras, Estado e Defesa Civil recebem o alerta do trecho crítico.'],
  ['Empresa contratante', 'O indicador do território é atualizado e a Rede Segura propõe apoio à colônia.'],
];
const DURACAO = [11500, 11500, 5600, 5800, 6200];

let token = 0, pausado = false, rodando = false;
let irPara;
let preparar = null;
const el = {};

// preparar: com a API, entra com as contas de demonstração e carrega os dados antes dos 40 s.
export function prepararDemo(navegar, opcoes = {}) {
  irPara = navegar;
  preparar = opcoes.preparar || null;
  el.barra = document.getElementById('demoBarra');
  el.passos = document.getElementById('demoPassos');
  el.texto = document.getElementById('demoTexto');
  el.pausa = document.getElementById('demoPausa');
  el.sair = document.getElementById('demoSair');
  el.botao = document.getElementById('botaoDemo');
  el.botao.querySelector('.botao-demo-ic').innerHTML = ic.play;
  el.passos.innerHTML = PASSOS.map(() => '<i></i>').join('');
  el.sair.innerHTML = ic.fechar;
  el.pausa.addEventListener('click', () => definirPausa(!pausado));
  el.sair.addEventListener('click', () => encerrar());
  el.botao.addEventListener('click', () => (rodando ? encerrar() : iniciarDemo()));
  el.barra.addEventListener('click', (e) => {
    const b = e.target.closest('[data-fim]');
    if (!b) return;
    if (b.dataset.fim === 'repetir') iniciarDemo(); else encerrar(false);
  });
}

export const demoRodando = () => rodando;

function definirPausa(v) {
  pausado = v;
  el.pausa.innerHTML = v ? ic.play : ic.pausa;
  el.pausa.setAttribute('aria-label', v ? 'Continuar demo' : 'Pausar demo');
  document.body.classList.toggle('demo-pausada', v);
}

function esperar(ms, meu) {
  return new Promise((ok, falha) => {
    let resta = ms;
    let t = performance.now();
    const tique = () => {
      if (meu !== token) return falha(new Error('cancelada'));
      const agora = performance.now();
      if (!pausado) resta -= agora - t;
      t = agora;
      if (resta <= 0) ok(); else setTimeout(tique, 60);
    };
    setTimeout(tique, Math.min(ms, 60));
  });
}

function passo(i) {
  const [titulo, texto] = PASSOS[i];
  el.texto.innerHTML = `<b>${i + 1} de 5 · ${titulo}</b>${texto}`;
  [...el.passos.children].forEach((barra, n) => {
    barra.className = n < i ? 'feito' : '';
    if (n === i) { void barra.offsetWidth; barra.style.setProperty('--dur', `${DURACAO[i]}ms`); barra.className = 'atual'; }
  });
}

const topo = () => window.scrollTo({ top: 0, behavior: 'auto' });

export async function iniciarDemo() {
  token++;
  const meu = token;
  const w = (ms) => esperar(ms, meu);
  rodando = true; definirPausa(false);
  document.body.classList.add('com-demo');
  el.barra.hidden = false;
  el.pausa.hidden = false;
  el.botao.setAttribute('data-rodando', '');
  el.botao.querySelector('.botao-demo-txt').textContent = 'Parar';
  el.botao.querySelector('.botao-demo-ic').innerHTML = ic.fechar;

  try {
    if (preparar) {
      el.texto.innerHTML = '<b>Preparando a apresentação</b>Entrando com as contas de demonstração do gestor e da empresa.';
      [...el.passos.children].forEach((b) => { b.className = ''; });
      const r = await preparar();
      if (meu !== token) return;
      if (!r.ok) { naoComecou(r.mensagem); return; }
    }
    store.reiniciar();
    irPara('pescador', { daDemo: true });
    topo();
    pesc.limparConversa();
    pesc.marcarPasso(0);
    passo(0);

    // 1. Relato
    await w(600);
    const au = pesc.audio('05:52');
    await w(1500); pesc.foto('05:52');
    await w(1100); pesc.localizacao('05:53');
    await w(1000); pesc.transcrever(au);
    await w(1300);
    const dg = pesc.digitando();
    await w(1000); dg.remove();
    pesc.marcarPasso(1);
    pesc.agente(demo.confirmacao, '05:53');
    await w(2400); pesc.dele(demo.resposta, '05:54');
    await w(900);

    // 2. Nota de confiança
    passo(1);
    pesc.marcarPasso(2);
    const rel = {
      id: 'R-DEMO0912', ponto: demo.ponto, mare: 'm6', data: demo.data, hora: demo.hora,
      texto: demo.texto_relato, gravidade: 2, midia: ['audio', 'foto', 'localizacao'],
      distancia_m: demo.distancia_m, mare_altura_m: demo.mare_altura_m, onda_m: demo.onda_m, vizinhos: 0,
    };
    const alvo = pontuar({ ...rel, vizinhos: 2, recuoSobe: true, temHistorico: true });
    const fat = {};
    pesc.mostrarNota();
    for (const id of ['localizacao', 'mare', 'onda', 'historico']) {
      await w(1050);
      fat[id] = alvo[id];
      if (fat.vizinhos == null) fat.vizinhos = 0;
      pesc.atualizarNota(fat, rel);
    }
    for (const v of demo.vizinhos) {
      await w(1300);
      rel.vizinhos += 1;
      fat.vizinhos = pontuar({ ...rel, recuoSobe: true, temHistorico: true }).vizinhos;
      pesc.atualizarNota(fat, rel);
    }
    rel.fatores = { ...fat };
    rel.nota = Object.values(fat).reduce((a, b) => a + b, 0);
    await w(1400);
    pesc.liberarRolagem();
    pesc.marcarPasso(3);
    pesc.agente(`Relato registrado no mapa, sem o seu nome. Nota ${rel.nota} de 100. Obrigado, Seu Jorge.`, '06:42');
    await w(1300);
    pesc.marcarPasso(4);
    pesc.alertaMsg(demo.alerta, '06:43');
    await w(1600);

    // 3. Mapa
    passo(2);
    store.adicionarRelato(rel);
    store.registrarRecuo(demo.ponto, demo.recuo_novo);
    irPara('mapa', { daDemo: true });
    topo();
    focarPonto(demo.ponto, { zoom: 14.5, duracao: 1.6 });
    await w(DURACAO[2]);

    // 4. Gestor
    passo(3);
    store.dispararAlerta({
      ponto: demo.ponto, data: demo.data,
      titulo: `${T1.nome} crítico`,
      texto: `Relato validado com nota ${rel.nota} no ${PONTO.nome}: recuo chegou a ${String(demo.recuo_novo).replace('.', ',')} m. Próxima maré grande em ${dataCurta(PROXIMA.data)}. Aviso automático enviado a ${demo.aviso_enviado_para} pessoas que acompanham o trecho.`,
      aviso: `Alerta da maré grande de ${dataCurta(PROXIMA.data)} enviado para ${demo.aviso_enviado_para} pessoas na ${PONTO.praia}`,
    });
    selecionarPonto(demo.ponto);
    irPara('gestor', { daDemo: true });
    topo();
    await w(DURACAO[3]);

    // 5. Empresa
    passo(4);
    irPara('empresa', { daDemo: true });
    topo();
    await w(3200);
    document.getElementById('eRede')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    await w(DURACAO[4] - 3200);

    fim();
  } catch (e) {
    if (e.message !== 'cancelada') throw e;
  }
}

function fim() {
  rodando = false;
  el.pausa.hidden = true;
  [...el.passos.children].forEach((b) => { b.className = 'feito'; });
  el.texto.innerHTML = `<span class="fim-demo"><span><b>Do relato ao repasse</b>Um relato do WhatsApp virou ponto no mapa, alerta para o gestor e apoio para a colônia.</span>
    <span class="bts"><button type="button" class="bt" data-fim="repetir">${ic.repetir} Repetir</button><button type="button" class="bt sec" data-fim="explorar">Explorar</button></span></span>`;
  restaurarBotao();
}

function naoComecou(mensagem) {
  rodando = false;
  el.pausa.hidden = true;
  el.texto.innerHTML = `<span class="fim-demo"><span><b>Não deu para começar</b>${mensagem}</span>
    <span class="bts"><button type="button" class="bt" data-fim="repetir">${ic.repetir} Tentar de novo</button></span></span>`;
  restaurarBotao();
}

function restaurarBotao() {
  el.botao.removeAttribute('data-rodando');
  el.botao.querySelector('.botao-demo-txt').textContent = 'Apresentar';
  el.botao.querySelector('.botao-demo-ic').innerHTML = ic.play;
}

export function encerrar(manterEstado = true) {
  token++;
  rodando = false;
  pausado = false;
  el.barra.hidden = true;
  document.body.classList.remove('com-demo');
  restaurarBotao();
  void manterEstado;
}
