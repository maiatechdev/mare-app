// Ponto único de entrada dos dados. As telas leem estes exports no mesmo formato dos JSON
// de src/data (ver README, "Esquema de dados"), venham eles da API ou do plano B.
//
// Com a API, o main.js chama carregarPublico() antes de montar as telas; os dados do gestor
// e da empresa chegam depois do login, por aplicarGestor() e aplicarEmpresa().
// Com VITE_API_SIMULADA=true (plano B, sem internet), tudo vem dos JSON empacotados.
import conteudo from './conteudo.json';
import demoJson from './demo.json';
import costa from './costa-osm.geojson?raw';

export const SIMULADA = import.meta.env.VITE_API_SIMULADA === 'true';

export let pontos = [];
export let limiares = { critico: 4, atencao: 2 };
export let relatosBase = [];
export let mares = { mares_grandes: [], proxima: null };
export let avisosBase = [];

// Objetos fixos, atualizados no lugar: quem guardou a referência (T1 em modelo.js) vê o contrato
// quando ele chega.
export const territorios = { territorios: [], proximos: conteudo.proximos, medicoes_tecnicas: conteudo.medicoes_tecnicas };
export const redeSegura = { ...conteudo.rede_segura, repasses: [] };

export const demo = demoJson;
export const costaOsm = JSON.parse(costa);

// O que já chegou além do público: o painel do gestor e os territórios da empresa.
export const carregado = { gestor: false, empresa: false, territoriosDaEmpresa: [] };

export function aplicarPublico(d) {
  pontos = d.pontos.pontos;
  limiares = d.pontos.limiares_m;
  relatosBase = d.relatos.relatos;
  mares = d.mares;
  territorios.territorios = d.territorios.territorios;
}

export function aplicarGestor(d) {
  relatosBase = d.relatos.relatos;
  avisosBase = d.avisos.avisos;
  juntarContratos(d.territorios.territorios);
  carregado.gestor = true;
}

export function aplicarEmpresa(d) {
  juntarContratos(d.territorios.territorios);
  redeSegura.repasses = d.rede_segura.repasses;
  carregado.territoriosDaEmpresa = d.territorios.territorios.map((t) => t.id);
  carregado.empresa = true;
}

// Ao sair: some tudo o que só a sessão podia ver.
export function esquecerDadosRestritos() {
  territorios.territorios.forEach((t) => { delete t.contrato; });
  avisosBase = [];
  redeSegura.repasses = [];
  carregado.gestor = false;
  carregado.empresa = false;
  carregado.territoriosDaEmpresa = [];
}

function juntarContratos(lista) {
  lista.forEach((t) => {
    const alvo = territorios.territorios.find((x) => x.id === t.id);
    if (alvo && t.contrato) alvo.contrato = t.contrato;
  });
}
