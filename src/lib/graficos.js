// Gráficos em SVG desenhados à mão: sem biblioteca, funcionam offline.
import { MARES, dataCurta, statusDe, metros } from './modelo.js';
import { limiares } from '../data/index.js';
import { recorte, costaProxima, costaNoRecorte, metrosPorPixel, pixel } from './recorte.js';
import { bandeiraSVG } from './icones.js';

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

// ---------- recortes reais (satélite) ----------

const COR_STATUS = { crit: 'var(--bandeira-crit)', aten: 'var(--bandeira-aten)', est: 'var(--bandeira-est)' };
// Mantém só os vértices de segmentos que cruzam o recorte (o SVG corta o resto).
const cruza = (a, b, w, h, m) => Math.max(a[0], b[0]) > -m && Math.min(a[0], b[0]) < w + m && Math.max(a[1], b[1]) > -m && Math.min(a[1], b[1]) < h + m;
const visiveis = (linhas, w, h, m = 20) => linhas
  .map((l) => l.filter((p, i) => (i > 0 && cruza(l[i - 1], p, w, h, m)) || (i < l.length - 1 && cruza(p, l[i + 1], w, h, m))))
  .filter((l) => l.length > 1);
const caminho = (l) => 'M' + l.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

// Ponto fixo, maré a maré: satélite real, costa de junho tracejada e a faixa levada pelo mar.
export function pranchaReal(p, recuo) {
  const z = 17, w = 150, h = 110;
  const c = costaProxima(p.lat, p.lon, z);
  const desloc = recuo / metrosPorPixel(p.lat, z);
  const cor = COR_STATUS[statusDe(recuo)];
  return recorte({
    cx: c.q[0] + c.normal[0] * 10, cy: c.q[1] + c.normal[1] * 10, z, w, h,
    rotulo: `Imagem de satélite do ponto fixo ${p.nome} com ${metros(recuo)} de recuo desde junho`,
    desenho: (proj) => {
      const base = visiveis(costaNoRecorte(proj, c.normal, 0), w, h);
      const atual = visiveis(costaNoRecorte(proj, c.normal, desloc), w, h);
      let s = '';
      if (recuo > 0) {
        base.forEach((l, i) => { const a = atual[i]; if (a) s += `<path d="${caminho(l)}L${a.slice().reverse().map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z" fill="${cor}" opacity=".45"/>`; });
        atual.forEach((l) => { s += `<path d="${caminho(l)}" fill="none" stroke="#14191C" stroke-width="3.6"/><path d="${caminho(l)}" fill="none" stroke="${cor}" stroke-width="2"/>`; });
      }
      base.forEach((l) => { s += `<path d="${caminho(l)}" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="4 3"/>`; });
      return s;
    },
  });
}

// Trecho contratado sobre o satélite, com os pontos fixos e seus status.
export function recorteTrecho(t, pontos, statusDePonto) {
  const z = 13, w = 360, h = 300;
  const lats = t.linha.map((c) => c[0]), lons = t.linha.map((c) => c[1]);
  const [cx, cy] = pixel((Math.min(...lats) + Math.max(...lats)) / 2, (Math.min(...lons) + Math.max(...lons)) / 2 - 0.006, z);
  return recorte({
    cx, cy, z, w, h,
    rotulo: `${t.nome} sobre imagem de satélite, com ${pontos.length} pontos fixos`,
    desenho: (proj) => {
      const l = t.linha.map(([la, lo]) => proj(la, lo));
      let s = `<path d="${caminho(l)}" fill="none" stroke="#14191C" stroke-width="7" stroke-linecap="round"/><path d="${caminho(l)}" fill="none" stroke="#5EA2F0" stroke-width="3.6" stroke-linecap="round"/>`;
      pontos.forEach((p) => {
        const [x, y] = proj(p.lat, p.lon);
        s += bandeiraSVG(statusDePonto(p), 20).replace('<svg', `<svg x="${(x - 3.6).toFixed(1)}" y="${(y - 24.3).toFixed(1)}"`);
        s += `<text class="rotulo-sat" x="${(x - 9).toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="end">${p.nome}</text>`;
      });
      const [ex, ey] = proj(t.linha[0][0], t.linha[0][1]);
      return s + `<text class="rotulo-sat rotulo-mar" x="${w - 12}" y="${h - 14}" text-anchor="end">OCEANO ATLÂNTICO</text>` + `<text class="rotulo-sat" x="${(ex + 10).toFixed(1)}" y="${(ey + 4).toFixed(1)}">${t.descricao.split(' a ')[0]}</text>`;
    },
  });
}
