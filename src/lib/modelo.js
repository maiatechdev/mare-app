// Regras do domínio: status por recuo, nota de confiança, indicador do território.
import { limiares, mares, territorios } from '../data/index.js';

export const NOMES_STATUS = { crit: 'Crítico', aten: 'Atenção', est: 'Estável' };

export function statusDe(metros) {
  if (metros >= limiares.critico) return 'crit';
  if (metros >= limiares.atencao) return 'aten';
  return 'est';
}
export const recuoAtual = (p) => p.recuo[p.recuo.length - 1];
export const statusPonto = (p) => statusDe(recuoAtual(p));

// Nota de confiança de 0 a 100: cinco fatores com teto fixo.
export const FATORES = [
  { id: 'localizacao', nome: 'Localização', max: 20 },
  { id: 'mare', nome: 'Maré no horário', max: 25 },
  { id: 'onda', nome: 'Altura de onda', max: 20 },
  { id: 'vizinhos', nome: 'Vizinhos que confirmaram', max: 20 },
  { id: 'historico', nome: 'Histórico do ponto', max: 15 },
];

export function pontuar({ distancia_m, mare_altura_m, onda_m, vizinhos, recuoSobe, temHistorico }) {
  return {
    localizacao: distancia_m <= 300 ? 20 : distancia_m <= 1000 ? 12 : 4,
    mare: mare_altura_m >= 2.2 ? 25 : mare_altura_m >= 1.8 ? 15 : 5,
    onda: onda_m >= 1.8 ? 20 : onda_m >= 1.3 ? 14 : 6,
    vizinhos: Math.min(20, vizinhos * 7),
    historico: !temHistorico ? 8 : recuoSobe ? 15 : 3,
  };
}
export const somaNota = (f) => Object.values(f).reduce((a, b) => a + b, 0);
export function faixaNota(n) {
  if (n >= 75) return { id: 'alta', nome: 'Confiança alta' };
  if (n >= 50) return { id: 'media', nome: 'Confiança média' };
  return { id: 'baixa', nome: 'Em revisão' };
}

export function explicaFator(id, r) {
  const v = (n) => String(n).replace('.', ',');
  switch (id) {
    case 'localizacao': return `Enviado a ${r.distancia_m} m do ponto fixo`;
    case 'mare': return `Maré de ${v(r.mare_altura_m)} m no horário (tábua da Marinha)`;
    case 'onda': return `Onda de ${v(r.onda_m)} m (Copernicus Marine)`;
    case 'vizinhos': return r.vizinhos ? `${r.vizinhos} ${r.vizinhos === 1 ? 'vizinho confirmou' : 'vizinhos confirmaram'} a menos de 300 m` : 'Aguardando vizinhos';
    case 'historico': return 'Coerente com o recuo já registrado';
    default: return '';
  }
}

// Índice de estabilidade do território: 100 = costa sem recuo.
// Cada metro médio de recuo nos pontos do trecho tira 10 pontos.
export function indiceTerritorio(pontosTrecho, idx) {
  if (!pontosTrecho.length) return 100;
  const media = pontosTrecho.reduce((s, p) => s + (p.recuo[idx ?? p.recuo.length - 1] ?? recuoAtual(p)), 0) / pontosTrecho.length;
  return Math.max(0, Math.round(100 - media * 10));
}

export const MARES = mares.mares_grandes;
export const PROXIMA = mares.proxima;
export const T1 = territorios.territorios[0];

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const dataCurta = (iso) => { const [, m, d] = iso.split('-'); return `${d}/${m}`; };
export const dataLonga = (iso) => { const [a, m, d] = iso.split('-'); return `${d}/${m}/${a}`; };
export const mesCurto = (iso) => MESES[+iso.split('-')[1] - 1];
export const metros = (n) => `${String(Math.round(n * 10) / 10).replace('.', ',')} m`;
export const reais = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
