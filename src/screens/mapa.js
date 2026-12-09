// Tela 2: mapa público real (Leaflet + OpenStreetMap) com mapa de reserva offline.
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { store } from '../lib/store.js';
import { costaOsm, territorios } from '../data/index.js';
import { statusPonto, recuoAtual, NOMES_STATUS, metros, dataCurta, PROXIMA, esc } from '../lib/modelo.js';
import { bandeiraSVG, ic } from '../lib/icones.js';

let raiz, mapa, camadaPontos, tiles, camadaProximos;
const marcadores = new Map();
let errosTile = 0, tilesOk = 0, modoReserva = false;

export function montarMapa(el) {
  raiz = el;
  raiz.classList.add('tela-mapa');
  raiz.innerHTML = `
    <div class="mapa-cab">
      <div>
        <h1 class="titulo-tela" id="titulo-mapa">Mapa público</h1>
        <p class="sub-tela">Zona norte de Ilhéus. Pontos de exemplo nas coordenadas reais. Nenhum relator é identificado.</p>
      </div>
    </div>
    <div class="mapa-wrap">
      <div id="mapaLeaflet" role="region" aria-label="Mapa da zona norte de Ilhéus com os pontos monitorados"></div>
      <p class="faixa-offline" id="faixaOffline" hidden>Sem internet no momento. Mostrando o mapa de reserva com a costa do OpenStreetMap salva no app.</p>
      <div class="mapa-ferr">
        <button type="button" id="btReserva" aria-pressed="false">${ic.camadas} Mapa de reserva</button>
        <button type="button" id="btProximos" aria-pressed="false">${ic.bandeira} Próximos territórios</button>
      </div>
    </div>
    <div class="mapa-legenda" aria-label="Legenda">
      <span>${bandeiraSVG('crit', 14)} Crítico: 4 m ou mais</span>
      <span>${bandeiraSVG('aten', 14)} Atenção: 2 a 4 m</span>
      <span>${bandeiraSVG('est', 14)} Estável: menos de 2 m</span>
      <span class="legenda-tam">Bandeira maior = nota maior</span>
    </div>
    <div class="mapa-resumo" id="mapaResumo"></div>`;

  raiz.querySelector('#btReserva').addEventListener('click', (e) => {
    const ativo = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', String(ativo));
    usarReserva(ativo);
  });
  raiz.querySelector('#btProximos').addEventListener('click', (e) => {
    const ativo = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', String(ativo));
    mostrarProximos(ativo);
  });
  store.ouvir((_, motivo) => { if (mapa && ['relato', 'relato-atualizado', 'recuo', 'reiniciar'].includes(motivo)) desenharPontos(); resumo(); });
  resumo();
}

function iniciar() {
  mapa = L.map('mapaLeaflet', { zoomControl: true, attributionControl: true, minZoom: 7, maxZoom: 18, zoomSnap: 0.5 });
  enquadrar();
  mapa.createPane('reserva').style.zIndex = 150;

  // Mapa de reserva: mar, costa e rodovias extraídos do OSM e empacotados no app.
  L.geoJSON(costaOsm, {
    pane: 'reserva', interactive: false,
    style: (f) => f.properties.tipo === 'mar'
      ? { color: '#14191C', weight: 0, fillColor: '#BFD6EE', fillOpacity: 1 }
      : f.properties.tipo === 'costa' ? { color: '#14191C', weight: 1.6 }
      : { color: '#9AA3A7', weight: 1.4, dashArray: '4 3' },
  }).addTo(mapa);
  mapa.getPane('reserva').style.background = '#ECE8DC';

  tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    crossOrigin: true,
  });
  tiles.on('tileerror', () => { errosTile++; if (errosTile >= 3 && tilesOk === 0) avisarOffline(true); });
  tiles.on('tileload', () => { tilesOk++; avisarOffline(false); });
  tiles.addTo(mapa);
  mapa.attributionControl.addAttribution('Costa de reserva © OpenStreetMap (ODbL) · Dados de exemplo');

  // Territórios: trecho contratado e trecho disponível.
  territorios.territorios.forEach((t) => {
    const contratado = t.status === 'contratado';
    L.polyline(t.linha, { color: '#14191C', weight: contratado ? 8 : 6, opacity: contratado ? 1 : .55, lineCap: 'butt', interactive: false }).addTo(mapa);
    L.polyline(t.linha, { color: contratado ? '#1F5FBF' : '#FFFFFF', weight: contratado ? 4 : 3, dashArray: contratado ? null : '6 6', lineCap: 'butt' })
      .bindTooltip(`${t.nome} · ${t.descricao}<br>${contratado ? 'Território monitorado (contrato simulado)' : 'Disponível para contratação'}`, { sticky: true })
      .addTo(mapa);
  });

  camadaPontos = L.layerGroup().addTo(mapa);
  const wrap = raiz.querySelector('.mapa-wrap');
  mapa.on('popupopen', () => wrap.classList.add('com-popup'));
  mapa.on('popupclose', () => wrap.classList.remove('com-popup'));
  desenharPontos();
  if (!navigator.onLine) avisarOffline(true);
}

const LIMITES = [[-14.776, -39.075], [-14.526, -39.030]];
function enquadrar() { mapa.fitBounds(LIMITES, { paddingTopLeft: [40, 100], paddingBottomRight: [40, 30] }); }

function avisarOffline(sim) {
  const f = raiz.querySelector('#faixaOffline');
  if (f) f.hidden = !sim || modoReserva;
}

function usarReserva(ativo) {
  modoReserva = ativo;
  if (!mapa) return;
  if (ativo) mapa.removeLayer(tiles); else tiles.addTo(mapa);
  avisarOffline(false);
}

// Escala fixa: o tamanho da bandeira cresce com a nota do último relato.
const tamanhoPorNota = (n) => Math.round(24 + Math.max(0, n - 50) / 50 * 12);

function ultimoRelato(p) {
  const rs = store.estado.relatos.filter((r) => r.ponto === p.id);
  return rs[rs.length - 1];
}

function desenharPontos() {
  if (!camadaPontos) return;
  camadaPontos.clearLayers();
  marcadores.clear();
  const novoId = store.estado.novoRelatoId;
  store.estado.pontos.forEach((p) => {
    const r = ultimoRelato(p);
    const st = statusPonto(p);
    const novo = r && r.id === novoId;
    const t = tamanhoPorNota(r ? r.nota : 50);
    const icone = L.divIcon({
      className: `marcador-bandeira${novo ? ' novo' : ''}`,
      html: `${bandeiraSVG(st, t)}${novo ? '<span class="pulso"></span>' : ''}`,
      iconSize: [t, t * 36 / 28], iconAnchor: [t * 5 / 28, t * 34 / 28], popupAnchor: [t * .3, -t * 1.1],
    });
    const m = L.marker([p.lat, p.lon], { icon: icone, title: `${p.nome}, ${NOMES_STATUS[st]}`, keyboard: true, riseOnHover: true, zIndexOffset: novo ? 1000 : 0 })
      .bindPopup(() => popup(p, r, novo), { maxWidth: 230, autoPanPaddingTopLeft: [60, 70], autoPanPaddingBottomRight: [20, 20] });
    m.addTo(camadaPontos);
    marcadores.set(p.id, m);
  });
}

function popup(p, r, novo) {
  const st = statusPonto(p);
  return `<div class="pop">
    <h3>${esc(p.nome)}</h3>
    <p class="pop-meta">${esc(p.praia)} · relator não identificado</p>
    <div class="pop-chips"><span class="selo ${st}">${NOMES_STATUS[st]}</span>${novo ? '<span class="novo-tag">Relato novo</span>' : ''}</div>
    <div class="linha-pop"><span>Recuo desde 15/06</span><b>${metros(recuoAtual(p))}</b></div>
    ${r ? `<div class="linha-pop"><span>Relato de ${dataCurta(r.data)}</span><b>Nota ${r.nota}</b></div>` : '<p>Sem relatos ainda.</p>'}
    <a href="#gestor" data-ponto="${p.id}">Ver no painel do gestor</a>
  </div>`;
}

function mostrarProximos(ativo) {
  if (!mapa) return;
  if (!camadaProximos) {
    const px = territorios.proximos;
    camadaProximos = L.layerGroup(px.locais.map((l) => L.marker([l.lat, l.lon], {
      icon: L.divIcon({ className: '', html: `<span class="rotulo-proposta">${l.nome} · proposta</span>`, iconSize: null, iconAnchor: [10, 10] }),
      keyboard: false,
    }).bindTooltip(px._aviso)));
  }
  if (ativo) {
    camadaProximos.addTo(mapa);
    mapa.flyToBounds([[-14.80, -39.10], [-12.90, -38.45]], { padding: [30, 30], duration: 1.2 });
  } else {
    mapa.removeLayer(camadaProximos);
    enquadrar();
  }
}

function resumo() {
  const el = raiz?.querySelector('#mapaResumo');
  if (!el) return;
  const ps = store.estado.pontos;
  const c = ps.filter((p) => statusPonto(p) === 'crit').length;
  const a = ps.filter((p) => statusPonto(p) === 'aten').length;
  el.innerHTML = `
    <div><b>${ps.length}</b><span>pontos fixos</span></div>
    <div><b>${c}</b><span>críticos</span></div>
    <div><b>${a}</b><span>em atenção</span></div>
    <div><b>${dataCurta(PROXIMA.data)}</b><span>próxima maré grande</span></div>
    <div><a href="/ilustrado/">Ver mapa ilustrado do v1</a></div>`;
}

export function mostrarMapa() {
  if (!mapa) iniciar();
  requestAnimationFrame(() => mapa.invalidateSize());
}

export function focarPonto(id, { abrir = true, zoom = 15, duracao = 1.6 } = {}) {
  if (!mapa) iniciar();
  const p = store.estado.pontos.find((x) => x.id === id);
  if (!p) return;
  mapa.invalidateSize();
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // A bandeira fica no terço de baixo para o balão abrir acima dela sem cobri-la.
  const alvo = mapa.unproject(mapa.project([p.lat, p.lon], zoom).subtract([0, mapa.getSize().y * 0.2]), zoom);
  if (reduzido) mapa.setView(alvo, zoom); else mapa.flyTo(alvo, zoom, { duration: duracao });
  const espera = reduzido ? 50 : duracao * 1000 + 100;
  setTimeout(() => {
    const el = marcadores.get(id)?.getElement();
    if (el && el.classList.contains('novo')) { el.classList.remove('novo'); void el.offsetWidth; el.classList.add('novo'); }
  }, espera);
  if (abrir) setTimeout(() => marcadores.get(id)?.openPopup(), espera + (reduzido ? 0 : 1100));
}

export function visaoGeral() {
  if (!mapa) return;
  mapa.closePopup();
  enquadrar();
}
