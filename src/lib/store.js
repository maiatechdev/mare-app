// Um único modelo de dados para as quatro telas. As telas leem daqui e se
// redesenham quando o store avisa. O modo demo só dispara ações aqui.
import { pontos, relatosBase, avisosBase, redeSegura } from '../data/index.js';

const clone = (o) => JSON.parse(JSON.stringify(o));
const ouvintes = new Set();

function estadoInicial() {
  return {
    pontos: clone(pontos),
    relatos: clone(relatosBase),
    avisos: clone(avisosBase),
    repasses: clone(redeSegura.repasses),
    novoRelatoId: null,   // relato da demo (Seu Jorge), quando existe
    alertaAtivo: null,    // alerta de trecho crítico disparado na demo
  };
}

export const store = {
  estado: estadoInicial(),
  ouvir(fn) { ouvintes.add(fn); return () => ouvintes.delete(fn); },
  avisar(motivo) { ouvintes.forEach((fn) => fn(this.estado, motivo)); },
  reiniciar() { this.estado = estadoInicial(); this.avisar('reiniciar'); },

  adicionarRelato(relato) {
    this.estado.relatos.push(relato);
    this.estado.novoRelatoId = relato.id;
    this.avisar('relato');
  },
  atualizarRelato(id, mudancas) {
    const r = this.estado.relatos.find((x) => x.id === id);
    if (r) Object.assign(r, mudancas);
    this.avisar('relato-atualizado');
  },
  registrarRecuo(pontoId, metros) {
    const p = this.estado.pontos.find((x) => x.id === pontoId);
    if (p) p.recuo = [...p.recuo, metros];
    this.avisar('recuo');
  },
  enviarAviso(aviso) {
    this.estado.avisos.unshift({ ...aviso, novo: true });
    this.avisar('aviso');
  },
  dispararAlerta(alerta) {
    this.estado.alertaAtivo = alerta;
    this.estado.avisos.unshift({ data: alerta.data, texto: alerta.aviso, novo: true });
    this.avisar('alerta');
  },
};
