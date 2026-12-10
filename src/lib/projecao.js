// Projeção simples do recuo: ritmo médio das últimas marés grandes, estendido no tempo.
// É uma estimativa para orientar a ação, não uma previsão física.
import { MARES, PROXIMA, recuoAtual, statusPonto, metros } from './modelo.js';
import { limiares } from '../data/index.js';

const DIA = 864e5;
const LUA = 29.53; // dias entre as marés grandes da série (uma por lunação)
const HOJE = '2026-12-09';

export const dataUltima = (p) => MARES[Math.min(p.recuo.length, MARES.length) - 1].data;

// Metros por maré grande, na média das últimas 3.
export function ritmo(p) {
  const r = p.recuo, n = r.length, k = Math.min(3, n - 1);
  return k > 0 ? Math.max(0, (r[n - 1] - r[n - 1 - k]) / k) : 0;
}

export function estimarEm(p, iso) {
  const d = (new Date(`${iso}T12:00:00`) - new Date(`${dataUltima(p)}T12:00:00`)) / DIA;
  return recuoAtual(p) + ritmo(p) * Math.max(0, d) / LUA;
}

// Quantas marés grandes até atingir o limiar, no ritmo atual.
export function quandoAtinge(p, limiar) {
  const a = recuoAtual(p), v = ritmo(p);
  if (a >= limiar) return { ja: true };
  if (v < 0.05) return null;
  const mares = Math.ceil((limiar - a) / v);
  const data = new Date(new Date(`${dataUltima(p)}T12:00:00`).getTime() + mares * LUA * DIA);
  return { mares, data };
}

const mesAno = (d) => d.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }).replace('.', '').replace(' de ', '/');
const dataDe = (iso) => new Date(`${iso}T12:00:00`);
export const diasAteProxima = () => Math.round((dataDe(PROXIMA.data) - dataDe(HOJE)) / DIA);

// Leitura em linguagem simples: o que está acontecendo, quando e o que fazer.
export function leitura(p) {
  const st = statusPonto(p), v = ritmo(p);
  const est = estimarEm(p, PROXIMA.data);
  const ritmoTxt = v >= 0.05 ? `Avança ${metros(v)} por maré grande` : 'Sem avanço relevante nas últimas marés';
  const base = { st, v, ritmoTxt, est };
  if (st === 'crit') {
    return {
      ...base,
      prazo: `Pode chegar a ${metros(est)} de recuo na maré grande de 24/12`,
      prazoCurto: `~${metros(est)} em 24/12`,
      acao: 'Não construir na faixa, tirar canoas e barracas da beira e manter a Defesa Civil avisada.',
    };
  }
  const alvo = st === 'aten' ? limiares.critico : limiares.atencao;
  const nome = st === 'aten' ? 'crítico' : 'atenção';
  const q = quandoAtinge(p, alvo);
  let prazo = 'Sem previsão de mudar de faixa no ritmo atual', prazoCurto = 'estável no ritmo atual';
  if (q && q.data <= dataDe(PROXIMA.data)) {
    prazo = `Pode virar ${nome} já na maré grande de 24/12`;
    prazoCurto = `${nome} já em 24/12`;
  } else if (q) {
    const meses = Math.max(1, Math.round((q.data - dataDe(HOJE)) / DIA / 30.4));
    prazo = `Pode virar ${nome} por volta de ${mesAno(q.data)}, em cerca de ${meses} ${meses === 1 ? 'mês' : 'meses'}`;
    prazoCurto = `${nome} em ~${meses} ${meses === 1 ? 'mês' : 'meses'}`;
  }
  return {
    ...base, prazo, prazoCurto,
    acao: st === 'aten'
      ? 'Acompanhar de perto na maré de 24/12 e avisar quem usa a faixa de areia.'
      : 'Monitoramento de rotina a cada maré grande.',
  };
}
