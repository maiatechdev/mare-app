// Um único modelo de dados para as quatro telas. As telas leem daqui e se
// redesenham quando o store avisa. A simulação do relato só dispara ações aqui.
import { pontos, relatosBase, avisosBase, redeSegura } from '../data/index.js';

const clone = (o) => JSON.parse(JSON.stringify(o));
const ouvintes = new Set();

function estadoInicial() {
  return {
    pontos: clone(pontos),
    relatos: clone(relatosBase),
    avisos: clone(avisosBase),
    repasses: clone(redeSegura.repasses),
    novoRelatoId: null,   // relato simulado (Seu Jorge), quando existe
    alertaAtivo: null,    // alerta de trecho crítico disparado pela simulação
  };
}

// O que a simulação do relato mudou. Fica guardado para sobreviver à troca de sessão, que
// refaz o estado com os dados da conta que entrou.
let simulacao = null;

export const store = {
  estado: estadoInicial(),
  ouvir(fn) { ouvintes.add(fn); return () => ouvintes.delete(fn); },
  avisar(motivo) { ouvintes.forEach((fn) => fn(this.estado, motivo)); },
  // Volta ao estado dos dados, sem a simulação (antes de simular de novo).
  reiniciar() { simulacao = null; this.estado = estadoInicial(); this.avisar('reiniciar'); },
  // Refaz o estado com os dados atuais (depois de entrar ou sair) e reaplica a simulação.
  recarregar() {
    this.estado = estadoInicial();
    if (simulacao) aplicar(this.estado, simulacao);
    this.avisar('recarregar');
  },

  // Fim da simulação: o relato entra no mapa, o recuo sobe e o alerta chega ao gestor.
  registrarSimulacao(dados) {
    simulacao = dados;
    aplicar(this.estado, dados);
    this.avisar('relato');
    this.avisar('recuo');
    this.avisar('alerta');
  },

  atualizarRelato(id, mudancas) {
    const r = this.estado.relatos.find((x) => x.id === id);
    if (r) Object.assign(r, mudancas);
    this.avisar('relato-atualizado');
  },
  enviarAviso(aviso) {
    this.estado.avisos.unshift({ ...aviso, novo: true });
    this.avisar('aviso');
  },
};

function aplicar(estado, { relato, pontoId, recuo, alerta }) {
  estado.relatos.push(relato);
  estado.novoRelatoId = relato.id;
  const p = estado.pontos.find((x) => x.id === pontoId);
  if (p) p.recuo = [...p.recuo, recuo];
  estado.alertaAtivo = alerta;
  estado.avisos.unshift({ data: alerta.data, texto: alerta.aviso, novo: true });
}
