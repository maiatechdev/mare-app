// Recortes reais do mapa: monta tiles de satélite (Esri) ou do OpenStreetMap num SVG
// e desenha por cima, na mesma projeção (Web Mercator). Sem biblioteca.
import { costaOsm } from '../data/index.js';

const T = 256;
export const FONTES = {
  sat: { url: (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`, credito: 'Imagem © Esri, Maxar, Earthstar Geographics' },
  osm: { url: (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`, credito: '© OpenStreetMap' },
};

export function pixel(lat, lon, z) {
  const n = T * 2 ** z;
  const s = Math.sin((lat * Math.PI) / 180);
  return [((lon + 180) / 360) * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n];
}
export const metrosPorPixel = (lat, z) => (156543.034 * Math.cos((lat * Math.PI) / 180)) / 2 ** z;

// Linhas de costa do OSM empacotadas no app.
const COSTA = costaOsm.features.filter((f) => f.properties.tipo === 'costa')
  .flatMap((f) => (f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates));

// Ponto da costa mais próximo e direção para a terra. No OSM a linha de costa
// corre com a terra à esquerda; em pixels (y para baixo) a esquerda é (dy, -dx).
export function costaProxima(lat, lon, z = 18) {
  const [px, py] = pixel(lat, lon, z);
  let melhor = null;
  COSTA.forEach((linha) => {
    for (let i = 0; i < linha.length - 1; i++) {
      const a = pixel(linha[i][1], linha[i][0], z), b = pixel(linha[i + 1][1], linha[i + 1][0], z);
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1)));
      const q = [a[0] + t * dx, a[1] + t * dy];
      const d = Math.hypot(px - q[0], py - q[1]);
      if (!melhor || d < melhor.d) {
        const L = Math.hypot(dx, dy) || 1;
        const nx = dy / L, ny = -dx / L;
        melhor = { d, q, normal: [nx, ny] };
      }
    }
  });
  return melhor;
}

// Monta o SVG do recorte centrado em [cx, cy] (pixels mundiais no zoom z).
export function recorte({ cx, cy, z, w, h, fonte = 'sat', rotulo, desenho = () => '' }) {
  const x0 = cx - w / 2, y0 = cy - h / 2;
  const proj = (lat, lon) => { const [X, Y] = pixel(lat, lon, z); return [X - x0, Y - y0]; };
  let tiles = '';
  for (let tx = Math.floor(x0 / T); tx <= Math.floor((x0 + w) / T); tx++) {
    for (let ty = Math.floor(y0 / T); ty <= Math.floor((y0 + h) / T); ty++) {
      tiles += `<image href="${FONTES[fonte].url(z, tx, ty)}" x="${(tx * T - x0).toFixed(1)}" y="${(ty * T - y0).toFixed(1)}" width="${T + 0.6}" height="${T + 0.6}" preserveAspectRatio="none"/>`;
    }
  }
  return `<svg class="recorte recorte-${fonte}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${rotulo}">
    <rect width="${w}" height="${h}" fill="#8FA9A0"/><g class="recorte-tiles">${tiles}</g>${desenho(proj, { x0, y0 })}</svg>`;
}

// Costa (linhas do OSM) dentro do recorte, deslocada para a terra em "desloc" pixels.
export function costaNoRecorte(proj, normal, desloc = 0) {
  const [nx, ny] = normal;
  return COSTA.map((linha) => linha.map(([lo, la]) => { const [x, y] = proj(la, lo); return [x + nx * desloc, y + ny * desloc]; }));
}
