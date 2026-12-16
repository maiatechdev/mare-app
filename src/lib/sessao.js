// Sessão do gestor e da empresa. A conta fica num cookie HttpOnly no servidor; aqui só o resumo
// (nome, papel, organização) para mostrar na tela.
import { api } from './api.js';
import { store } from './store.js';
import { aplicarGestor, aplicarEmpresa, esquecerDadosRestritos, carregado } from '../data/index.js';

export const sessao = { atual: null };
const ouvintes = new Set();
export const ouvirSessao = (fn) => { ouvintes.add(fn); return () => ouvintes.delete(fn); };
function mudou() { store.reiniciar(); ouvintes.forEach((fn) => fn(sessao.atual)); }

export function definirSessaoInicial(dados) { sessao.atual = dados || null; }

async function carregarDoPapel(papel) {
  const r = await api('GET', papel === 'gestor' ? '/api/gestor' : '/api/empresa');
  if (r.ok) (papel === 'gestor' ? aplicarGestor : aplicarEmpresa)(r.dados);
  return r;
}

async function abrir(resposta) {
  if (!resposta.ok) return resposta;
  sessao.atual = resposta.dados;
  const r = await carregarDoPapel(resposta.dados.papel);
  mudou();
  return r.ok ? resposta : r;
}

export function entrar(email, senha) {
  return api('POST', '/api/sessao', { email, senha }).then(abrir);
}

// Botão Apresentar: entra com a conta de demonstração do gestor, carrega os dados dele, entra
// com a da empresa e carrega os dela. Se os dois já estão na memória, não repete.
export async function entrarNaDemonstracao() {
  if (carregado.gestor && carregado.empresa) return { ok: true };
  for (const papel of ['gestor', 'empresa']) {
    const r = await api('POST', '/api/sessao/demonstracao', { papel }).then(abrir);
    if (!r.ok) return r;
  }
  return { ok: true };
}

export async function sair() {
  await api('DELETE', '/api/sessao');
  sessao.atual = null;
  esquecerDadosRestritos();
  mudou();
}
