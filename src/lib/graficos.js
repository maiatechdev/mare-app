// Gráficos em SVG desenhados à mão: sem biblioteca, funcionam offline.
import { MARES, dataCurta, statusDe, metros } from './modelo.js';
import { limiares } from '../data/index.js';

const COR = { crit: '#D8281E', aten: '#F2B705', est: '#1E8A4C' };

// Recuo acumulado por maré grande, com os limiares e o momento em que virou crítico.
export function graficoRecuo(p) {
  const W = 340, H = 170, x0 = 34, x1 = W - 12, y0 = 18, y1 = H - 28;
  const n = p.recuo.length;
  const max = Math.max(8, Math.ceil(Math.max(...p.recuo) + 1));
  const x = (i) => x0 + (x1 - x0) * (n === 1 ? 0 : i / (n - 1));
  const y = (v) => y1 - (y1 - y0) * (v / max);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Recuo acumulado por maré grande: ${p.recuo.map((v, i) => `${dataCurta(MARES[i].data)} ${metros(v)}`).join(', ')}">`;
  for (let v = 0; v <= max; v += 2) s += `<line x1="${x0}" x2="${x1}" y1="${y(v)}" y2="${y(v)}" stroke="#E8EAE5"/><text x="${x0 - 6}" y="${y(v) + 4}" font-size="10" text-anchor="end" fill="#6B7479">${v}</text>`;
  s += `<line x1="${x0}" x2="${x1}" y1="${y(limiares.critico)}" y2="${y(limiares.critico)}" stroke="#D8281E" stroke-dasharray="5 4"/>`;
  s += `<text x="${x1}" y="${y(limiares.critico) - 5}" font-size="10" font-weight="700" text-anchor="end" fill="#A31B13">crítico: ${limiares.critico} m</text>`;
  s += `<line x1="${x0}" x2="${x1}" y1="${y(limiares.atencao)}" y2="${y(limiares.atencao)}" stroke="#C99700" stroke-dasharray="2 4"/>`;
  const onset = p.recuo.findIndex((v) => v >= limiares.critico);
  if (onset > 0) s += `<line x1="${x(onset)}" x2="${x(onset)}" y1="${y0 - 6}" y2="${y1}" stroke="#14191C" stroke-width="1"/><text x="${x(onset) - 4}" y="${y0 - 8 + 10}" font-size="10" text-anchor="end" fill="#14191C" font-weight="700">virou crítico</text>`;
  s += `<polyline points="${p.recuo.map((v, i) => `${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="#14191C" stroke-width="2.4" stroke-linejoin="round"/>`;
  p.recuo.forEach((v, i) => {
    const ult = i === n - 1;
    s += `<circle cx="${x(i)}" cy="${y(v)}" r="${ult ? 6 : 4}" fill="${COR[statusDe(v)]}" stroke="#14191C" stroke-width="${ult ? 2 : 1.2}"/>`;
    if (ult || i === onset) s += `<text x="${x(i)}" y="${y(v) - 11}" font-size="11.5" font-weight="700" text-anchor="${ult ? 'end' : 'middle'}" fill="#14191C">${metros(v)}</text>`;
    s += `<text x="${x(i)}" y="${H - 9}" font-size="10" text-anchor="middle" fill="#4A5459">${dataCurta(MARES[i].data)}</text>`;
  });
  return s + '</svg>';
}

// Pranchas de mesma escala e enquadramento: a linha da água avança com o recuo.
export function prancha(recuo, rotulo) {
  const avance = Math.min(60, recuo * 7);
  const borda = 104 - avance;
  return `<svg viewBox="0 0 120 80" role="img" aria-label="Ilustração do ponto fixo com ${metros(recuo)} de recuo">
    <rect width="120" height="80" fill="#A8C49A"/>
    <circle cx="18" cy="20" r="9" fill="#6D9160"/><circle cx="30" cy="58" r="10" fill="#6D9160"/>
    <rect x="${Math.min(borda, 70)}" y="0" width="${Math.max(0, 120 - Math.min(borda, 70))}" height="80" fill="#E3CF9E"/>
    <rect x="44" y="28" width="16" height="16" fill="#F3F4F1" stroke="#14191C" stroke-width="1"/><path d="M42 30l10-8 10 8z" fill="#A4442F"/>
    <path d="M${borda} 0 q6 10 0 20 t0 20 t0 20 t0 20 H120 V0z" fill="#3E7FB8"/>
    <path d="M${borda} 0 q6 10 0 20 t0 20 t0 20 t0 20" fill="none" stroke="#fff" stroke-width="1.5"/>
    <line x1="70" y1="0" x2="70" y2="80" stroke="#14191C" stroke-dasharray="3 3" opacity=".6"/>
    ${rotulo ? `<text x="4" y="76" font-size="8" fill="#14191C" font-weight="700">${rotulo}</text>` : ''}
  </svg>`;
}

// Histórico do índice do território, com o momento da mudança marcado.
export function graficoIndice(valores, rotulos, destaque) {
  const W = 340, H = 150, x0 = 30, x1 = W - 14, y0 = 14, y1 = H - 26;
  const min = Math.max(0, Math.floor((Math.min(...valores) - 10) / 10) * 10), max = 100;
  const n = valores.length;
  const x = (i) => x0 + (x1 - x0) * (i / (n - 1));
  const y = (v) => y1 - (y1 - y0) * ((v - min) / (max - min));
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Índice de estabilidade por maré grande: ${valores.map((v, i) => `${rotulos[i]} ${v}`).join(', ')}">`;
  for (let v = min; v <= max; v += 10) s += `<line x1="${x0}" x2="${x1}" y1="${y(v)}" y2="${y(v)}" stroke="#E8EAE5"/><text x="${x0 - 6}" y="${y(v) + 4}" font-size="10" text-anchor="end" fill="#6B7479">${v}</text>`;
  s += `<path d="M${x(0)},${y1} ${valores.map((v, i) => `L${x(i)},${y(v)}`).join(' ')} L${x(n - 1)},${y1}Z" fill="#1F5FBF" opacity=".12"/>`;
  s += `<polyline points="${valores.map((v, i) => `${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="#1F5FBF" stroke-width="2.6" stroke-linejoin="round"/>`;
  valores.forEach((v, i) => {
    const ult = i === n - 1;
    s += `<circle cx="${x(i)}" cy="${y(v)}" r="${ult ? 5.5 : 3.5}" fill="${ult && destaque ? '#D8281E' : '#fff'}" stroke="#14191C" stroke-width="1.6"/>`;
    s += `<text x="${x(i)}" y="${H - 8}" font-size="10" text-anchor="middle" fill="#4A5459">${rotulos[i]}</text>`;
    if (ult) s += `<text x="${x(i) - 8}" y="${y(v) - 10}" font-size="12" font-weight="700" text-anchor="end" fill="#14191C">${v}</text>`;
  });
  return s + '</svg>';
}

// Mastro de 0 a 100: a mesma assinatura da nota de confiança, em versão estática.
export function mastro(valor, cor, rotulo) {
  return `<div class="mastro mastro-fixo" role="img" aria-label="${rotulo}: ${valor} de 100">
    <span class="mastro-pau"></span><span class="mastro-base"></span>
    <span class="mastro-cabo" style="bottom:calc(6px + (100% - 12px) * ${valor / 100} + 20px)"></span>
    <span class="mastro-limite" style="bottom:calc(6px + (100% - 12px) * .75)"></span>
    <div class="mastro-escala"><span style="top:6px">100</span><span style="top:calc(6px + (100% - 12px) * .25)">75</span><span style="top:50%">50</span><span style="bottom:0;transform:none">0</span></div>
    <span class="mastro-bandeira" style="bottom:calc(6px + (100% - 12px) * ${valor / 100});--cor:${cor}"></span>
  </div>`;
}
