// Plano B (VITE_API_SIMULADA=true): os JSON empacotados no app, no mesmo formato das respostas
// da API. Só entra no build quando o plano B está ligado.
import pontosJson from './pontos.json';
import relatosJson from './relatos.json';
import maresJson from './mares.json';
import territoriosJson from './territorios.json';
import redeJson from './rede-segura.json';
import avisosJson from './avisos.json';

const clone = (o) => JSON.parse(JSON.stringify(o));

export const publico = {
  pontos: pontosJson,
  relatos: relatosJson,
  mares: maresJson,
  territorios: { territorios: territoriosJson.territorios.map(({ contrato, ...t }) => (void contrato, clone(t))) },
};

export const gestor = { relatos: relatosJson, avisos: avisosJson, territorios: territoriosJson };

export const empresa = {
  territorios: { territorios: territoriosJson.territorios.filter((t) => t.contrato) },
  rede_segura: { repasses: redeJson.repasses },
};
