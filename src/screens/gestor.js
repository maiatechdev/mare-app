// Tela 3: painel do gestor público (prefeituras, Estado e Defesa Civil).
import { store } from '../lib/store.js';
import { MARES, PROXIMA, NOMES_STATUS, statusPonto, recuoAtual, metros, dataCurta, dataLonga, faixaNota, esc } from '../lib/modelo.js';
import { graficoRecuo, prancha } from '../lib/graficos.js';
import { bandeiraSVG, ic } from '../lib/icones.js';
import { imprimirRelatorioTrecho } from '../lib/relatorio.js';

let raiz, aoVerNoMapa;
const filtro = { status: 'todos', praia: 'todas', periodo: 'tudo' };
let selecionado = 1;

const PERIODOS = { ultima: 'Última maré grande', tres: 'Últimos 3 meses', tudo: 'Desde junho' };
const inicioPeriodo = () => ({ ultima: '2026-11-09', tres: '2026-09-09', tudo: '2026-01-01' }[filtro.periodo]);

export function montarGestor(el, opcoes) {
  raiz = el;
  aoVerNoMapa = opcoes.aoVerNoMapa;
  raiz.innerHTML = `
    <div class="envolve">
      <div class="cabeca-tela">
        <div>
          <h1 class="titulo-tela" id="titulo-gestor">Painel do gestor público</h1>
          <p class="sub-tela">Para prefeituras, Estado e Defesa Civil: onde não construir, onde agir primeiro e quem avisar antes da maré grande.</p>
        </div>
        <span class="rotulo-ex">Números de exemplo</span>
      </div>
      <div id="gAlerta"></div>
      <p class="resumo-gestor" id="gResumo"></p>
      <div class="gestor-grade">
        <section class="bloco" aria-labelledby="gListaTit">
          <h2 class="titulo-bloco" id="gListaTit">Pontos fixos</h2>
          <p class="contagem" id="gContagem"></p>
          <div class="filtros">
            <label>Status<select id="fStatus"><option value="todos">Todos</option><option value="crit">Crítico</option><option value="aten">Atenção</option><option value="est">Estável</option></select></label>
            <label>Praia<select id="fPraia"></select></label>
            <label>Período<select id="fPeriodo">${Object.entries(PERIODOS).map(([k, v]) => `<option value="${k}"${k === 'tudo' ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
          </div>
          <ul class="lista-pontos" id="gLista"></ul>
        </section>
        <section class="bloco" id="gDetalhe" aria-live="polite"></section>
      </div>
      <section class="bloco" aria-labelledby="gAvTit">
        <h2 class="titulo-bloco" id="gAvTit">Retorno para a comunidade</h2>
        <p class="sub-tela" style="margin:-4px 0 8px">Avisos enviados a quem acompanha cada trecho. Exemplos: o envio ainda não está em produção.</p>
        <ul class="avisos" id="gAvisos"></ul>
      </section>
    </div>`;

  const praias = [...new Set(store.estado.pontos.map((p) => p.praia))];
  raiz.querySelector('#fPraia').innerHTML = `<option value="todas">Todas</option>${praias.map((p) => `<option>${esc(p)}</option>`).join('')}`;
  raiz.querySelector('#fStatus').addEventListener('change', (e) => { filtro.status = e.target.value; render(); });
  raiz.querySelector('#fPraia').addEventListener('change', (e) => { filtro.praia = e.target.value; render(); });
  raiz.querySelector('#fPeriodo').addEventListener('change', (e) => { filtro.periodo = e.target.value; render(); });
  raiz.querySelector('#gLista').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-id]');
    if (b) { selecionado = +b.dataset.id; render(); if (matchMedia('(max-width: 959px)').matches) raiz.querySelector('#gDetalhe').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  raiz.querySelector('#gDetalhe').addEventListener('click', (e) => {
    if (e.target.closest('[data-acao="mapa"]')) aoVerNoMapa(selecionado);
    if (e.target.closest('[data-acao="relatorio"]')) imprimirRelatorioTrecho(store.estado.pontos.find((p) => p.id === selecionado).praia);
  });
  raiz.querySelector('#gAlerta').addEventListener('click', (e) => {
    const b = e.target.closest('[data-acao]');
    if (!b) return;
    if (b.dataset.acao === 'ver') { selecionado = +b.dataset.id; render(); raiz.querySelector('#gDetalhe').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    if (b.dataset.acao === 'mapa') aoVerNoMapa(+b.dataset.id);
  });
  store.ouvir(() => render());
  render();
}

export function selecionarPonto(id) { selecionado = id; render(); }

function relatosNoPeriodo(pId) {
  const ini = inicioPeriodo();
  return store.estado.relatos.filter((r) => r.ponto === pId && r.data >= ini);
}

function render() {
  if (!raiz) return;
  const { pontos, relatos, alertaAtivo } = store.estado;
  const crit = pontos.filter((p) => statusPonto(p) === 'crit');

  // Alerta do trecho crítico
  const a = alertaAtivo;
  raiz.querySelector('#gAlerta').innerHTML = a
    ? `<div class="faixa-alerta nova" role="alert">
        <span class="icone-alerta">${ic.alerta}</span>
        <div><h2>Alerta: ${esc(a.titulo)}</h2><p>${esc(a.texto)}</p>
        <div class="acoes"><button class="bt" type="button" data-acao="ver" data-id="${a.ponto}">Ver histórico do ponto</button><button class="bt sec" type="button" data-acao="mapa" data-id="${a.ponto}">${ic.mapa} Ver no mapa</button></div></div>
      </div>`
    : `<div class="faixa-alerta" role="status">
        <span class="icone-alerta">${ic.alerta}</span>
        <div><h2>${crit.length} pontos críticos antes da maré grande de ${dataCurta(PROXIMA.data)}</h2>
        <p>${crit.map((p) => `${p.nome} (${metros(recuoAtual(p))})`).join(', ')}. Preamar prevista às ${PROXIMA.preamar.replace(':', 'h')}, ${String(PROXIMA.altura_m).replace('.', ',')} m (exemplo).</p>
        <div class="acoes"><button class="bt sec" type="button" data-acao="ver" data-id="${crit[0]?.id ?? 1}">Ver o mais crítico</button></div></div>
      </div>`;

  // Indicadores
  const doMes = relatos.filter((r) => r.data >= '2026-11-09');
  const validos = doMes.filter((r) => r.nota >= 75).length;
  const ultimaMare = relatos.reduce((m, r) => (r.mare > m ? r.mare : m), 'm0');
  const cobertos = new Set(relatos.filter((r) => r.mare === ultimaMare).map((r) => r.ponto)).size;
  const nAten = pontos.filter((p) => statusPonto(p) === 'aten').length;
  raiz.querySelector('#gContagem').innerHTML = `<span>${bandeiraSVG('crit', 14)}<b>${crit.length}</b> críticos</span><span>${bandeiraSVG('aten', 14)}<b>${nAten}</b> em atenção</span><span>${bandeiraSVG('est', 14)}<b>${pontos.length - crit.length - nAten}</b> estáveis</span>`;
  raiz.querySelector('#gResumo').innerHTML = `<b>${doMes.length} relatos</b> desde a maré de 09/11, <b>${doMes.length ? Math.round(validos / doMes.length * 100) : 0}%</b> com confiança alta. <b>${cobertos} de ${pontos.length}</b> pontos já têm relato na maré de ${dataCurta(MARES[+ultimaMare.slice(1)].data)}.`;

  // Lista
  const lista = pontos
    .filter((p) => filtro.status === 'todos' || statusPonto(p) === filtro.status)
    .filter((p) => filtro.praia === 'todas' || p.praia === filtro.praia)
    .sort((x, y) => recuoAtual(y) - recuoAtual(x));
  raiz.querySelector('#gLista').innerHTML = lista.length
    ? lista.map((p) => {
      const st = statusPonto(p);
      const n = relatosNoPeriodo(p.id).length;
      return `<li><button type="button" data-id="${p.id}" aria-current="${p.id === selecionado}">
        ${bandeiraSVG(st, 22)}
        <span><b>${esc(p.nome)}</b><small>${esc(p.praia)} · ${NOMES_STATUS[st]} · ${n} ${n === 1 ? 'relato' : 'relatos'}</small></span>
        <span class="recuo">${metros(recuoAtual(p))}<small><br>recuo</small></span>
      </button></li>`;
    }).join('')
    : '<li class="vazio">Nenhum ponto com esses filtros. Troque o status ou a praia para ver mais.</li>';

  // Avisos
  raiz.querySelector('#gAvisos').innerHTML = store.estado.avisos.map((av) => `<li class="${av.novo ? 'novo' : ''}">${ic.enviar}<span>${esc(av.texto)}<small>${dataLonga(av.data)}</small></span></li>`).join('');

  detalhe();
}

function detalhe() {
  const el = raiz.querySelector('#gDetalhe');
  const p = store.estado.pontos.find((x) => x.id === selecionado);
  const st = statusPonto(p);
  const rels = relatosNoPeriodo(p.id).slice().reverse();
  const novoId = store.estado.novoRelatoId;
  el.innerHTML = `
    <div class="det-cab">
      <div><h2>${esc(p.nome)}</h2>
        <p class="praia">${esc(p.praia)} · ${p.trecho ? `Trecho ${p.trecho.replace('T', 'Norte ')}` : 'fora dos trechos contratados'}</p>
        <span class="selo ${st}">${NOMES_STATUS[st]}</span> <span class="rotulo-ex">Recuo acumulado ${metros(recuoAtual(p))}</span></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="bt sec" type="button" data-acao="mapa">${ic.mapa} Ver no mapa</button>
        <button class="bt" type="button" data-acao="relatorio">${ic.imprimir} Relatório do trecho</button>
      </div>
    </div>
    <h3 class="titulo-bloco">Recuo acumulado por maré grande</h3>
    <div class="grafico">${graficoRecuo(p)}</div>
    <h3 class="titulo-bloco" style="margin-top:16px">Ponto fixo, maré a maré</h3>
    <div class="pranchas">${p.recuo.map((v, i) => `<figure>${prancha(v)}<figcaption><span>${dataCurta(MARES[i].data)}</span><span>${metros(v)}</span></figcaption></figure>`).join('')}</div>
    <p class="sub-tela" style="font-size:12.5px;margin-top:6px">Ilustrações na mesma escala. Na versão real, fotos datadas enviadas pela comunidade no ponto fixo.</p>
    <h3 class="titulo-bloco" style="margin-top:16px">Histórico de relatos · ${rels.length}</h3>
    ${rels.length ? `<div class="tabela"><table>
      <thead><tr><th>Data</th><th>Relato</th><th class="num">Nota</th><th class="num">Maré</th><th class="num">Onda</th><th class="num">Vizinhos</th></tr></thead>
      <tbody>${rels.map((r) => `<tr class="${r.id === novoId ? 'novo-relato' : ''}"><td>${dataCurta(r.data)}<br><small>${r.hora}</small></td><td>${esc(r.texto)}</td>
        <td class="num"><span class="nota-pill ${faixaNota(r.nota).id}">${r.nota}</span></td>
        <td class="num">${String(r.mare_altura_m).replace('.', ',')} m</td><td class="num">${String(r.onda_m).replace('.', ',')} m</td><td class="num">${r.vizinhos}</td></tr>`).join('')}</tbody>
    </table></div>` : '<p class="vazio">Sem relatos neste período. Escolha "Desde junho" para ver o histórico completo.</p>'}`;
}
