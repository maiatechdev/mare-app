// Ponto único de entrada dos dados. Hoje lê os JSON de exemplo empacotados
// no app (funciona offline). Quando houver backend, troque estes imports por
// chamadas à API mantendo o mesmo formato (ver README, "Esquema de dados").
import pontosJson from './pontos.json';
import relatosJson from './relatos.json';
import maresJson from './mares.json';
import territoriosJson from './territorios.json';
import redeJson from './rede-segura.json';
import avisosJson from './avisos.json';
import demoJson from './demo.json';
import costa from './costa-osm.geojson?raw';

export const pontos = pontosJson.pontos;
export const limiares = pontosJson.limiares_m;
export const relatosBase = relatosJson.relatos;
export const mares = maresJson;
export const territorios = territoriosJson;
export const redeSegura = redeJson;
export const avisosBase = avisosJson.avisos;
export const demo = demoJson;
export const costaOsm = JSON.parse(costa);
