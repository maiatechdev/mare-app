// Simulação do relato: toca a conversa do Seu Jorge com o agente na tela Pescador (áudio, foto,
// localização, nota de confiança e alerta). Não troca de tela: no fim, o relato entra no mapa,
// no painel do gestor e no indicador da empresa, e quem apresenta navega pelas abas.
import { store } from './lib/store.js';
import { demo, pontos } from './data/index.js';
import { pontuar, PROXIMA, dataCurta, T1 } from './lib/modelo.js';
import { ic } from './lib/icones.js';
import * as pesc from './screens/pescador.js';
import { selecionarPonto } from './screens/gestor.js';

const PONTO = pontos.find((p) => p.id === demo.ponto);

let token = 0, rodando = false;
let irPara;
let botao;

export function prepararSimulacao(navegar) {
  irPara = navegar;
  botao = document.getElementById('botaoSimular');
  restaurarBotao();
  botao.addEventListener('click', () => (rodando ? parar() : simular()));
}

function esperar(ms, meu) {
  return new Promise((ok, falha) => setTimeout(() => (meu === token ? ok() : falha(new Error('cancelada'))), ms));
}

export async function simular() {
  token++;
  const meu = token;
  const w = (ms) => esperar(ms, meu);
  rodando = true;
  botao.setAttribute('data-rodando', '');
  botao.querySelector('.botao-simular-txt').textContent = 'Parar';
  botao.querySelector('.botao-simular-ic').innerHTML = ic.fechar;

  try {
    store.reiniciar();
    irPara('pescador');
    window.scrollTo({ top: 0, behavior: 'auto' });
    pesc.limparConversa();
    pesc.marcarPasso(0);

    // Relato: áudio, foto, localização e a confirmação do agente.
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

    // Nota de confiança: os fatores entram um a um e a bandeira sobe.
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
    for (let i = 0; i < demo.vizinhos.length; i++) {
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

    // O relato segue para as outras telas, sem sair desta.
    store.registrarSimulacao({
      relato: rel,
      pontoId: demo.ponto,
      recuo: demo.recuo_novo,
      alerta: {
        ponto: demo.ponto, data: demo.data,
        titulo: `${T1.nome} crítico`,
        texto: `Relato validado com nota ${rel.nota} no ${PONTO.nome}: recuo chegou a ${String(demo.recuo_novo).replace('.', ',')} m. Próxima maré grande em ${dataCurta(PROXIMA.data)}. Aviso automático enviado a ${demo.aviso_enviado_para} pessoas que acompanham o trecho.`,
        aviso: `Alerta da maré grande de ${dataCurta(PROXIMA.data)} enviado para ${demo.aviso_enviado_para} pessoas na ${PONTO.praia}`,
      },
    });
    selecionarPonto(demo.ponto);
    rodando = false;
    restaurarBotao();
  } catch (e) {
    if (e.message !== 'cancelada') throw e;
  }
}

function restaurarBotao() {
  botao.removeAttribute('data-rodando');
  botao.querySelector('.botao-simular-txt').textContent = 'Simular relato';
  botao.querySelector('.botao-simular-ic').innerHTML = ic.play;
}

// Parar no meio: volta a conversa ao começo e tira o que a simulação já tinha mudado.
export function parar() {
  token++;
  rodando = false;
  restaurarBotao();
  store.reiniciar();
  pesc.conversaInicial();
}
