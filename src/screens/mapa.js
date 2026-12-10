// Tela 2: mapa público real (Leaflet + OpenStreetMap) com mapa de reserva offline.
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { store } from '../lib/store.js';
import { costaOsm, territorios } from '../data/index.js';
import { statusPonto, recuoAtual, NOMES_STATUS, metros, dataCurta, PROXIMA, esc } from '../lib/modelo.js';
import { bandeiraSVG, ic } from '../lib/icones.js';

let raiz, mapa, camadaPontos, tiles, camadaProximos;
const T_CONTRATADO = territorios.territorios.find((t) => t.status === 'contratado');
const T_DISPONIVEL = territorios.territorios.find((t) => t.status !== 'contratado');
const marcadores = new Map();
let errosTile = 0, tilesOk = 0, modoReserva = false;

export function montarMapa(el) {
  raiz = el;
  raiz.classList.add('tela-mapa');
  raiz.innerHTML = `
    <div class="mapa-grade">
    <div class="mapa-wrap">
      <div class="mapa-placa">
        <div class="placa-titulo"><h1 class="titulo-tela" id="titulo-mapa">Mapa público</h1></div>
        <p class="mapa-onde">Zona norte de Ilhéus · nenhum relator é identificado</p>
      </div>
      <div id="mapaLeaflet" role="region" aria-label="Mapa da zona norte de Ilhéus com os pontos monitorados"></div>
      <p class="faixa-offline" id="faixaOffline" hidden>Sem internet no momento. Mostrando o mapa de reserva com a costa do OpenStreetMap salva no app.</p>
      <div class="mapa-ferr">
        <button type="button" id="btReserva" aria-pressed="false">${ic.camadas}<span>Mapa de reserva</span></button>
        <button type="button" id="btProximos" aria-pressed="false">${ic.bandeira}<span>Próximos territórios</span></button>
      </div>
    </div>
    <aside class="mapa-painel" aria-label="Resumo do mapa">
      <section class="mp-bloco" aria-labelledby="mpSit">
        <h2 class="titulo-bloco" id="mpSit">Situação da costa</h2>
        <div id="mpSituacao"></div>
      </section>
      <section class="mp-bloco" aria-labelledby="mpPts">
        <div class="mp-cab"><h2 class="titulo-bloco" id="mpPts">Pontos monitorados</h2><span class="mp-dica">Toque para ver no mapa</span></div>
        <ol class="mp-lista" id="mpLista"></ol>
      </section>
      <section class="mp-bloco mp-legenda" aria-labelledby="mpLeg">
        <h2 class="titulo-bloco" id="mpLeg">Como ler o mapa</h2>
        <ul>
          <li>${bandeiraSVG('crit', 16)}<span><b>Crítico</b> 4 m ou mais de recuo desde junho</span></li>
          <li>${bandeiraSVG('aten', 16)}<span><b>Atenção</b> de 2 a 4 m</span></li>
          <li>${bandeiraSVG('est', 16)}<span><b>Estável</b> menos de 2 m</span></li>
          <li><span class="leg-tam">${bandeiraSVG('est', 11)}${bandeiraSVG('est', 17)}</span><span>Quanto maior a bandeira, maior a nota de confiança do último relato</span></li>
          <li><span class="leg-linha contratado"></span><span><b>${esc(T_CONTRATADO.nome)}</b> monitorado, ${String(T_CONTRATADO.extensao_km).replace('.', ',')} km</span></li>
          <li><span class="leg-linha disponivel"></span><span><b>${esc(T_DISPONIVEL.nome)}</b> disponível para contratação</span></li>
          <li><span class="leg-pulso"></span><span>Relato novo, chegou agora</span></li>
        </ul>
        <p class="mp-fonte">Mapa © OpenStreetMap. Pontos nas coordenadas reais da costa; relatos sem o nome de quem enviou.</p>
      </section>
    </aside>
    </div>`;
  raiz.querySelector('#mpLista').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-id]');
    if (!b) return;
    focarPonto(+b.dataset.id, { zoom: 15, duracao: 1.2 });
    if (matchMedia('(max-width: 959px)').matches) raiz.querySelector('.mapa-wrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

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
  mapa = L.map('mapaLeaflet', { zoomControl: false, attributionControl: true, minZoom: 7, maxZoom: 18, zoomSnap: 0.5 });
  L.control.zoom({ position: 'bottomright', zoomInTitle: 'Aproximar', zoomOutTitle: 'Afastar' }).addTo(mapa);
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
  mapa.attributionControl.addAttribution('Costa de reserva © OpenStreetMap');

  // Territórios: trecho contratado e trecho disponível.
  territorios.territorios.forEach((t) => {
    const contratado = t.status === 'contratado';
    L.polyline(t.linha, { color: '#14191C', weight: contratado ? 8 : 6, opacity: contratado ? 1 : .55, lineCap: 'butt', interactive: false }).addTo(mapa);
    L.polyline(t.linha, { color: contratado ? '#1F5FBF' : '#FFFFFF', weight: contratado ? 4 : 3, dashArray: contratado ? null : '6 6', lineCap: 'butt' })
      .bindTooltip(`${t.nome} · ${t.descricao}<br>${contratado ? 'Território monitorado' : 'Disponível para contratação'}`, { sticky: true })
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
function enquadrar() { mapa.fitBounds(LIMITES, { paddingTopLeft: [40, 110], paddingBottomRight: [40, 30] }); }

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
const tamanhoPorNota = (n) => Math.round(30 + Math.max(0, n - 50) / 50 * 12);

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
      .bindPopup(() => popup(p, r, novo), { maxWidth: 230, autoPanPaddingTopLeft: [20, 120], autoPanPaddingBottomRight: [20, 20] });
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
  const el = raiz?.querySelector('#mpSituacao');
  if (!el) return;
  const ps = store.estado.pontos;
  const n = { crit: 0, aten: 0, est: 0 };
  ps.forEach((p) => { n[statusPonto(p)]++; });
  const dias = Math.round((new Date(`${PROXIMA.data}T12:00:00`) - new Date('2026-12-09T12:00:00')) / 864e5);
  const validos = store.estado.relatos.filter((r) => r.nota >= 75).sort((x, y) => `${x.data}${x.hora}`.localeCompare(`${y.data}${y.hora}`));
  const ult = validos[validos.length - 1];
  const pUlt = ult && ps.find((p) => p.id === ult.ponto);
  el.innerHTML = `
    <div class="mp-contagem">
      ${['crit', 'aten', 'est'].map((s) => `<div class="mp-n ${s}">${bandeiraSVG(s, 18)}<b>${n[s]}</b><span>${{ crit: 'críticos', aten: 'em atenção', est: 'estáveis' }[s]}</span></div>`).join('')}
    </div>
    <p class="mp-linha">${ic.onda}<span>Maré grande em <b>${dias} dias</b> · ${dataCurta(PROXIMA.data)}, preamar ${PROXIMA.preamar.replace(':', 'h')}, ${String(PROXIMA.altura_m).replace('.', ',')} m</span></p>
    ${ult ? `<p class="mp-linha">${ic.escudo}<span>Último relato validado: <b>${esc(pUlt.nome)}</b>, ${dataCurta(ult.data)} às ${ult.hora} · nota ${ult.nota}</span></p>` : ''}`;
  const novoId = store.estado.novoRelatoId;
  raiz.querySelector('#mpLista').innerHTML = ps.slice().sort((x, y) => recuoAtual(y) - recuoAtual(x)).map((p) => {
    const st = statusPonto(p);
    const r = ultimoRelato(p);
    const novo = r && r.id === novoId;
    return `<li><button type="button" data-id="${p.id}"${novo ? ' class="novo"' : ''}>
      ${bandeiraSVG(st, 20)}
      <span class="mp-nome"><b>${esc(p.nome)}</b><small>${esc(p.praia)}${p.trecho ? ` · ${p.trecho === 'T1' ? 'Trecho Norte 1' : 'Trecho Norte 2'}` : ''}${novo ? ' · <em>relato novo</em>' : ''}</small></span>
      <span class="mp-val"><b>${metros(recuoAtual(p))}</b><small>${r ? `nota ${r.nota}` : 'sem relato'}</small></span>
      <i class="mp-barra ${st}" style="--v:${Math.min(1, recuoAtual(p) / 8)}" aria-hidden="true"></i>
    </button></li>`;
  }).join('');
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
