// Tela 2: mapa público real (Leaflet), com ruas do OpenStreetMap ou imagens de satélite da Esri.
// Sem internet, aparece sozinha a costa salva no app (mar, costa e rodovias do OSM).
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { store } from '../lib/store.js';
import { costaOsm, territorios } from '../data/index.js';
import { statusPonto, statusDe, recuoAtual, NOMES_STATUS, metros, dataCurta, PROXIMA, MARES, indiceTerritorio, esc } from '../lib/modelo.js';
import { leitura, diasAteProxima } from '../lib/projecao.js';
import { graficoProjecao, sparkline } from '../lib/graficos.js';
import { bandeiraSVG, ic } from '../lib/icones.js';

let raiz, mapa, camadaPontos, ruas, satelite, camadaProximos;
const T_CONTRATADO = territorios.territorios.find((t) => t.status === 'contratado');
const T_DISPONIVEIS = territorios.territorios.filter((t) => t.status !== 'contratado');
const marcadores = new Map();
let errosTile = 0, tilesOk = 0, modoSatelite = false;
let selecionado = null; // ponto mostrado no cartão do painel
const NOME_TRECHO = Object.fromEntries(territorios.territorios.map((t) => [t.id, t.nome]));
const nomesLista = (xs) => xs.length > 1 ? `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}` : xs[0];

export function montarMapa(el) {
  raiz = el;
  raiz.classList.add('tela-mapa');
  raiz.innerHTML = `
    <div class="mapa-grade">
    <div class="mapa-wrap">
      <div class="mapa-placa">
        <div class="placa-titulo"><h1 class="titulo-tela" id="titulo-mapa">Mapa público</h1></div>
        <p class="mapa-onde">Orla de Salvador · nenhum relator é identificado</p>
      </div>
      <div id="mapaLeaflet" role="region" aria-label="Mapa da orla atlântica de Salvador com os pontos monitorados"></div>
      <p class="faixa-offline" id="faixaOffline" hidden>Sem internet no momento. Mostrando a costa salva no app.</p>
      <div class="mapa-ferr">
        <button type="button" id="btSatelite" aria-pressed="false">${ic.camadas}<span>Satélite</span></button>
        <button type="button" id="btProximos" aria-pressed="false">${ic.bandeira}<span>Próximos territórios</span></button>
      </div>
    </div>
    <aside class="mapa-painel" aria-label="Resumo do mapa">
      <section class="mp-bloco" aria-labelledby="mpSit">
        <h2 class="titulo-bloco" id="mpSit">Situação da costa</h2>
        <div id="mpSituacao"></div>
      </section>
      <section class="mp-bloco mp-foco" aria-labelledby="mpFocoT">
        <div class="mp-cab"><h2 class="titulo-bloco" id="mpFocoT">Ponto em destaque</h2><span class="mp-dica">Toque numa bandeira para trocar</span></div>
        <div id="mpFoco" aria-live="polite"></div>
      </section>
      <section class="mp-bloco" aria-labelledby="mpTr">
        <h2 class="titulo-bloco" id="mpTr">Trechos monitorados</h2>
        <div id="mpTrechos" class="mp-trechos"></div>
      </section>
      <section class="mp-bloco" aria-labelledby="mpPts">
        <div class="mp-cab"><h2 class="titulo-bloco" id="mpPts">Pontos monitorados</h2><span class="mp-dica">Linha: junho até 24/12</span></div>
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
          <li><span class="leg-linha disponivel"></span><span><b>${esc(nomesLista(T_DISPONIVEIS.map((t) => t.nome)))}</b> disponíveis para contratação</span></li>
          ${territorios.medicoes_tecnicas.map((m) => `<li><span class="leg-medicao" aria-hidden="true"></span><span><b>Medição técnica</b> ${esc(m.texto)}</span></li>`).join('')}
          <li><span class="leg-pulso"></span><span>Relato novo, chegou agora</span></li>
        </ul>
        <p class="mp-fonte">Mapa © OpenStreetMap; satélite © Esri, Maxar, Earthstar Geographics. Pontos nas coordenadas reais da costa; relatos sem o nome de quem enviou.</p>
      </section>
    </aside>
    </div>`;
  raiz.querySelector('#mpLista').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-id]');
    if (!b) return;
    escolherNaLista(+b.dataset.id);
  });

  raiz.querySelector('#btSatelite').addEventListener('click', (e) => {
    const ativo = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', String(ativo));
    usarSatelite(ativo);
  });
  raiz.querySelector('#btProximos').addEventListener('click', (e) => {
    const ativo = e.currentTarget.getAttribute('aria-pressed') !== 'true';
    e.currentTarget.setAttribute('aria-pressed', String(ativo));
    mostrarProximos(ativo);
  });
  raiz.querySelector('#mpTrechos').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-id]');
    if (!b) return;
    escolherNaLista(+b.dataset.id);
  });
  raiz.querySelector('#mpFoco').addEventListener('click', (e) => {
    if (e.target.closest('[data-ver]')) {
      focarPonto(selecionado, { zoom: 15, duracao: 1.2 });
      if (matchMedia('(max-width: 959px)').matches) raiz.querySelector('.mapa-wrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  store.ouvir((_, motivo) => {
    if (motivo === 'reiniciar') selecionado = null;
    if (motivo === 'relato' && store.estado.novoRelatoId) {
      const r = store.estado.relatos.find((x) => x.id === store.estado.novoRelatoId);
      if (r) selecionado = r.ponto;
    }
    if (mapa && ['relato', 'relato-atualizado', 'recuo', 'reiniciar', 'recarregar'].includes(motivo)) desenharPontos();
    resumo();
  });
  resumo();
}

function iniciar() {
  mapa = L.map('mapaLeaflet', { zoomControl: false, attributionControl: true, minZoom: 7, maxZoom: 18, zoomSnap: 0.25 });
  L.control.zoom({ position: 'bottomright', zoomInTitle: 'Aproximar', zoomOutTitle: 'Afastar' }).addTo(mapa);
  enquadrar();
  mapa.createPane('reserva').style.zIndex = 150;

  // Costa salva no app (mar, costa e rodovias do OSM): fica por baixo e só aparece sem internet.
  L.geoJSON(costaOsm, {
    pane: 'reserva', interactive: false,
    style: (f) => f.properties.tipo === 'mar'
      ? { color: '#14191C', weight: 0, fillColor: '#BFD6EE', fillOpacity: 1 }
      : f.properties.tipo === 'costa' ? { color: '#14191C', weight: 1.6 }
      : { color: '#9AA3A7', weight: 1.4, dashArray: '4 3' },
  }).addTo(mapa);
  mapa.getPane('reserva').style.background = '#ECE8DC';

  ruas = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    crossOrigin: true, className: 'tiles-ruas',
  });
  // Satélite: imagens da Esri com os nomes de bairros e lugares por cima.
  const esri = 'https://server.arcgisonline.com/ArcGIS/rest/services';
  satelite = L.layerGroup([
    L.tileLayer(`${esri}/World_Imagery/MapServer/tile/{z}/{y}/{x}`, {
      maxZoom: 19, maxNativeZoom: 18, crossOrigin: true,
      attribution: 'Imagem © Esri, Maxar, Earthstar Geographics',
    }),
    L.tileLayer(`${esri}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`, {
      maxZoom: 19, maxNativeZoom: 18, crossOrigin: true,
    }),
  ]);
  [ruas, ...satelite.getLayers()].forEach((c) => {
    c.on('tileerror', () => { errosTile++; if (errosTile >= 3 && tilesOk === 0) avisarOffline(true); });
    c.on('tileload', () => { tilesOk++; avisarOffline(false); });
  });
  (modoSatelite ? satelite : ruas).addTo(mapa);
  mapa.attributionControl.addAttribution('Costa salva no app © OpenStreetMap');

  // Territórios: trecho contratado e trecho disponível.
  territorios.territorios.forEach((t) => {
    const contratado = t.status === 'contratado';
    L.polyline(t.linha, { color: '#14191C', weight: contratado ? 8 : 6, opacity: contratado ? 1 : .55, lineCap: 'butt', interactive: false }).addTo(mapa);
    L.polyline(t.linha, { color: contratado ? '#1F5FBF' : '#FFFFFF', weight: contratado ? 4 : 3, dashArray: contratado ? null : '6 6', lineCap: 'butt' })
      .bindTooltip(`${t.nome} · ${t.descricao}<br>${contratado ? 'Território monitorado' : 'Disponível para contratação'}`, { sticky: true })
      .addTo(mapa);
  });

  // Medição técnica que já existe (não é dado da M.A.R.E).
  territorios.medicoes_tecnicas.forEach((m) => L.marker([m.lat, m.lon], {
    icon: L.divIcon({ className: '', html: `<span class="rotulo-medicao">${esc(m.nome)} · medição técnica</span>`, iconSize: null, iconAnchor: [0, 0] }),
    keyboard: false,
  }).bindTooltip(m.texto).addTo(mapa));

  // Longe da orla (próximos territórios) o rótulo da Barra só atrapalha.
  const zoomRotulos = () => mapa.getContainer().classList.toggle('zoom-longe', mapa.getZoom() < 11);
  mapa.on('zoomend', zoomRotulos); zoomRotulos();

  camadaPontos = L.layerGroup().addTo(mapa);
  const wrap = raiz.querySelector('.mapa-wrap');
  mapa.on('popupopen', () => wrap.classList.add('com-popup'));
  mapa.on('popupclose', () => wrap.classList.remove('com-popup'));
  desenharPontos();
  if (!navigator.onLine) avisarOffline(true);
}

// Orla atlântica de Salvador, da Barra a Itapuã. No celular (tela em pé) o recorte
// vai do Rio Vermelho à Boca do Rio, com a Pituba no centro; o resto se vê arrastando.
const LIMITES = [[-13.020, -38.545], [-12.950, -38.358]];
const LIMITES_CELULAR = [[-13.016, -38.479], [-12.978, -38.421]];
// Mapa de largura média (tablet, notebook pequeno): da Barra à Boca do Rio.
const LIMITES_MEDIO = [[-13.020, -38.540], [-12.976, -38.420]];
function enquadrar() {
  const larg = mapa.getSize().x;
  if (larg < 600) mapa.fitBounds(LIMITES_CELULAR, { paddingTopLeft: [16, 120], paddingBottomRight: [16, 20] });
  else if (larg < 800) mapa.fitBounds(LIMITES_MEDIO, { paddingTopLeft: [30, 120], paddingBottomRight: [30, 30] });
  else mapa.fitBounds(LIMITES, { paddingTopLeft: [40, 110], paddingBottomRight: [40, 30] });
}

function avisarOffline(sim) {
  const f = raiz.querySelector('#faixaOffline');
  if (f) f.hidden = !sim;
}

function usarSatelite(ativo) {
  modoSatelite = ativo;
  if (!mapa) return;
  errosTile = 0; tilesOk = 0;
  mapa.removeLayer(ativo ? ruas : satelite);
  (ativo ? satelite : ruas).addTo(mapa);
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
    m.on('click', () => selecionar(p.id));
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
    <div class="linha-pop"><span>Tendência</span><b>${leitura(p).prazoCurto}</b></div>
    ${r ? `<div class="linha-pop"><span>Relato de ${dataCurta(r.data)}</span><b>Nota ${r.nota}</b></div>` : '<p>Sem relatos ainda.</p>'}
    <a href="#gestor" data-ponto="${p.id}">Ver no painel do gestor</a>
  </div>`;
}

function mostrarProximos(ativo) {
  if (!mapa) return;
  if (!camadaProximos) {
    const px = territorios.proximos;
    camadaProximos = L.layerGroup([
      L.marker([-12.985, -38.44], {
        icon: L.divIcon({ className: '', html: '<span class="rotulo-piloto">Salvador · piloto</span>', iconSize: null, iconAnchor: [0, 0] }),
        keyboard: false, interactive: false,
      }),
      ...px.locais.filter((l) => l.lat).map((l) => L.marker([l.lat, l.lon], {
        icon: L.divIcon({ className: '', html: `<span class="rotulo-proposta">${l.nome} · proposta</span>`, iconSize: null, iconAnchor: [10, 10] }),
        keyboard: false,
      }).bindTooltip(px._aviso)),
    ]);
  }
  if (ativo) {
    camadaProximos.addTo(mapa);
    const estreito = mapa.getSize().x < 600;
    mapa.flyToBounds([[-14.80, -39.10], [-12.94, -38.35]], { paddingTopLeft: [estreito ? 20 : 30, estreito ? 150 : 130], paddingBottomRight: [estreito ? 70 : 80, 40], duration: 1.2 });
  } else {
    mapa.removeLayer(camadaProximos);
    enquadrar();
  }
}

function escolherNaLista(id) {
  selecionar(id);
  focarPonto(id, { zoom: 15, duracao: 1.2 });
  if (matchMedia('(max-width: 959px)').matches) raiz.querySelector('.mapa-wrap').scrollIntoView({ behavior: 'smooth', block: 'start' });
  else {
    const pn = raiz.querySelector('.mapa-painel'), fc = raiz.querySelector('.mp-foco');
    pn.scrollTo({ top: pn.scrollTop + fc.getBoundingClientRect().top - pn.getBoundingClientRect().top, behavior: 'smooth' });
  }
}

function selecionar(id) {
  selecionado = id;
  cartaoFoco();
  raiz.querySelectorAll('#mpLista button[data-id]').forEach((b) => b.setAttribute('aria-current', String(+b.dataset.id === id)));
}

const maisCritico = () => store.estado.pontos.reduce((a, p) => (recuoAtual(p) > recuoAtual(a) ? p : a));

function cartaoFoco() {
  const el = raiz?.querySelector('#mpFoco');
  if (!el) return;
  const p = store.estado.pontos.find((x) => x.id === selecionado) || maisCritico();
  selecionado = p.id;
  const l = leitura(p), r = ultimoRelato(p);
  el.innerHTML = `<article class="foco ${l.st}">
    <header class="foco-cab">${bandeiraSVG(l.st, 24)}<div><h3>${esc(p.nome)}</h3><p>${esc(p.praia)}${p.trecho ? ` · ${NOME_TRECHO[p.trecho]}` : ' · fora dos trechos'}</p></div><span class="selo ${l.st}">${NOMES_STATUS[l.st]}</span></header>
    <div class="foco-num">
      <div><span>Recuo desde 15/06</span><b>${metros(recuoAtual(p))}</b></div>
      <div><span>Ritmo</span><b>${l.v >= 0.05 ? `+${metros(l.v)}` : '0 m'}</b><small>por maré grande</small></div>
      <div><span>Em ${dataCurta(PROXIMA.data)}</span><b>~${metros(l.est)}</b><small>estimativa</small></div>
    </div>
    <figure class="foco-graf">${graficoProjecao(p, l.est)}
      <figcaption><span><i class="lg-medido"></i>medido em cada maré grande</span><span><i class="lg-estim ${statusDe(l.est)}"></i>estimativa no ritmo atual</span></figcaption></figure>
    <p class="foco-prazo">${ic.onda}<span><b>${l.prazo}.</b> ${l.ritmoTxt}.</span></p>
    <div class="foco-acao"><span>O que fazer agora</span><p>${l.acao}</p></div>
    ${p.caso_real ? `<p class="caso-real"><span>Histórico do local</span>${esc(p.caso_real)}</p>` : ''}
    <div class="foco-pe">
      <p>${r ? `Último relato: ${dataCurta(r.data)} às ${r.hora}, nota ${r.nota}` : 'Sem relatos da comunidade ainda'}</p>
      <button type="button" class="bt-link" data-ver>${ic.pino}Ver no mapa</button>
    </div>
  </article>`;
}

function trechos() {
  const el = raiz?.querySelector('#mpTrechos');
  if (!el) return;
  const ps = store.estado.pontos;
  const pilha = (lista) => {
    const n = { crit: 0, aten: 0, est: 0 };
    lista.forEach((p) => { n[statusPonto(p)]++; });
    const txt = [n.crit && `${n.crit} ${n.crit === 1 ? 'crítico' : 'críticos'}`, n.aten && `${n.aten} em atenção`, n.est && `${n.est} ${n.est === 1 ? 'estável' : 'estáveis'}`].filter(Boolean).join(' · ');
    return `<div class="mp-pilha" role="img" aria-label="${txt}">${['crit', 'aten', 'est'].map((s) => n[s] ? `<i class="${s}" style="flex:${n[s]}"></i>` : '').join('')}</div><p class="mp-pilha-txt">${txt}</p>`;
  };
  const grupos = [
    { t: T_CONTRATADO, lista: ps.filter((p) => p.trecho === T_CONTRATADO.id) },
    ...T_DISPONIVEIS.map((t) => ({ t, lista: ps.filter((p) => p.trecho === t.id) })),
  ].filter(({ lista }) => lista.length);
  const fora = ps.filter((p) => !p.trecho);
  el.innerHTML = grupos.map(({ t, lista }) => {
    const contratado = t.status === 'contratado';
    const n = Math.min(...lista.map((p) => p.recuo.length));
    const ind = indiceTerritorio(lista), antes = indiceTerritorio(lista, n - 2), d = ind - antes;
    const pior = lista.reduce((a, p) => (recuoAtual(p) > recuoAtual(a) ? p : a), lista[0]);
    return `<div class="mp-trecho${contratado ? ' contratado' : ''}">
      <div class="mp-trecho-cab"><span class="leg-linha ${contratado ? 'contratado' : 'disponivel'}"></span><b>${esc(t.nome)}</b><small>${String(t.extensao_km).replace('.', ',')} km · ${contratado ? 'monitorado' : 'disponível'}</small></div>
      <p class="mp-trecho-desc">${esc(t.descricao)} · ${lista.length} ${lista.length === 1 ? 'ponto' : 'pontos'}</p>
      ${pilha(lista)}
      <div class="mp-trecho-ind">
        <span>Índice de estabilidade</span><b>${ind}</b><small class="${d < 0 ? 'cai' : ''}">${d < 0 ? `−${-d}` : d > 0 ? `+${d}` : 'sem mudança'} na maré de ${dataCurta(MARES[n - 1].data)}</small>
      </div>
      ${pior && statusPonto(pior) !== 'est' ? `<button type="button" class="mp-trecho-pior" data-id="${pior.id}">Mais exposto: <b>${esc(pior.nome)}</b>, ${leitura(pior).prazoCurto}</button>` : ''}
    </div>`;
  }).join('') + (fora.length ? `<div class="mp-trecho">
      <div class="mp-trecho-cab"><span class="leg-linha fora"></span><b>Fora dos trechos</b><small>relatos da comunidade</small></div>
      <p class="mp-trecho-desc">${fora.map((p) => esc(p.nome)).join(', ')}</p>
      ${pilha(fora)}
    </div>` : '');
}

function resumo() {
  const el = raiz?.querySelector('#mpSituacao');
  if (!el) return;
  const ps = store.estado.pontos;
  const n = { crit: 0, aten: 0, est: 0 };
  ps.forEach((p) => { n[statusPonto(p)]++; });
  const dias = diasAteProxima();
  const validos = store.estado.relatos.filter((r) => r.nota >= 75).sort((x, y) => `${x.data}${x.hora}`.localeCompare(`${y.data}${y.hora}`));
  const ult = validos[validos.length - 1];
  const pUlt = ult && ps.find((p) => p.id === ult.ponto);
  const mudam = ps.filter((p) => statusPonto(p) !== 'crit' && leitura(p).prazoCurto.includes('24/12'));
  el.innerHTML = `
    <div class="mp-contagem">
      ${['crit', 'aten', 'est'].map((s) => `<div class="mp-n ${s}">${bandeiraSVG(s, 18)}<b>${n[s]}</b><span>${{ crit: 'críticos', aten: 'em atenção', est: 'estáveis' }[s]}</span></div>`).join('')}
    </div>
    <p class="mp-linha">${ic.onda}<span>Maré grande em <b>${dias} dias</b> · ${dataCurta(PROXIMA.data)}, preamar ${PROXIMA.preamar.replace(':', 'h')}, ${String(PROXIMA.altura_m).replace('.', ',')} m</span></p>
    ${mudam.length ? `<p class="mp-linha mp-alerta">${ic.alerta}<span>Na maré de ${dataCurta(PROXIMA.data)}, <b>${mudam.map((p) => esc(p.nome)).join(' e ')}</b> ${mudam.length === 1 ? 'pode mudar' : 'podem mudar'} de faixa no ritmo atual</span></p>` : ''}
    ${ult ? `<p class="mp-linha">${ic.escudo}<span>Último relato validado: <b>${esc(pUlt.nome)}</b>, ${dataCurta(ult.data)} às ${ult.hora} · nota ${ult.nota}</span></p>` : ''}`;
  cartaoFoco();
  const novoId = store.estado.novoRelatoId;
  raiz.querySelector('#mpLista').innerHTML = ps.slice().sort((x, y) => recuoAtual(y) - recuoAtual(x)).map((p) => {
    const st = statusPonto(p);
    const r = ultimoRelato(p);
    const novo = r && r.id === novoId;
    const l = leitura(p);
    return `<li><button type="button" data-id="${p.id}"${novo ? ' class="novo"' : ''} aria-current="${p.id === selecionado}">
      ${bandeiraSVG(st, 20)}
      <span class="mp-nome"><b>${esc(p.nome)}</b><small>${esc(p.praia)}${p.trecho ? ` · ${NOME_TRECHO[p.trecho]}` : ''}${novo ? ' · <em>relato novo</em>' : ''}</small><small class="mp-tend ${st}">${l.prazoCurto}</small></span>
      ${sparkline(p, l.est)}
      <span class="mp-val"><b>${metros(recuoAtual(p))}</b><small>${r ? `nota ${r.nota}` : 'sem relato'}</small></span>
    </button></li>`;
  }).join('');
  trechos();
}

let focou = false; // a demo ou a lista já levou o mapa a um ponto
export function mostrarMapa() {
  const novo = !mapa;
  if (novo) iniciar();
  // Na primeira abertura o tamanho real só existe depois do layout: reenquadra com ele.
  requestAnimationFrame(() => { mapa.invalidateSize(); if (novo && !focou) enquadrar(); });
}

export function focarPonto(id, { abrir = true, zoom = 15, duracao = 1.6 } = {}) {
  if (!mapa) iniciar();
  const p = store.estado.pontos.find((x) => x.id === id);
  if (!p) return;
  focou = true;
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
