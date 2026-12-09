// Tela 4: empresa contratante. Prova o modelo de negócio: território,
// indicador auditável e repasses da Rede Segura.
import { store } from '../lib/store.js';
import { territorios, redeSegura } from '../data/index.js';
import { MARES, T1, indiceTerritorio, statusPonto, metros, reais, dataLonga, dataCurta, faixaNota, esc } from '../lib/modelo.js';
import { graficoIndice, mastro } from '../lib/graficos.js';
import { bandeiraSVG, ic } from '../lib/icones.js';
import { imprimirRelatorioAuditavel, baixarCSV } from '../lib/relatorio.js';

let raiz;
let indiceAnterior = null;

export function montarEmpresa(el) {
  raiz = el;
  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('[data-acao]');
    if (!b) return;
    if (b.dataset.acao === 'pdf') imprimirRelatorioAuditavel(T1, indiceAtual());
    if (b.dataset.acao === 'csv') baixarCSV(T1);
  });
  store.ouvir((_, motivo) => render(motivo));
  render();
}

const pontosT1 = () => store.estado.pontos.filter((p) => p.trecho === T1.id);
const indiceAtual = () => indiceTerritorio(pontosT1());

function serieIndice() {
  const ps = pontosT1();
  const n = Math.max(...ps.map((p) => p.recuo.length));
  return Array.from({ length: n }, (_, i) => indiceTerritorio(ps, i));
}

// Desenho do trecho contratado a partir das coordenadas reais da costa.
function mapaTrecho() {
  const linha = T1.linha;
  const ps = pontosT1();
  const lats = linha.map((c) => c[0]), lons = linha.map((c) => c[1]);
  const la0 = Math.min(...lats) - 0.002, la1 = Math.max(...lats) + 0.002;
  const lo0 = Math.min(...lons) - 0.012, lo1 = Math.max(...lons) + 0.010;
  const W = 340, H = 220;
  const k = Math.min(W / ((lo1 - lo0) * 0.967), H / (la1 - la0));
  const x = (lo) => (lo - lo0) * 0.967 * k + (W - (lo1 - lo0) * 0.967 * k) / 2;
  const y = (la) => (la1 - la) * k;
  const costa = linha.map((c) => `${x(c[1]).toFixed(1)},${y(c[0]).toFixed(1)}`).join(' ');
  const terra = `M0,0 L${x(linha[linha.length - 1][1]).toFixed(1)},0 ` + linha.slice().reverse().map((c) => `L${x(c[1]).toFixed(1)},${y(c[0]).toFixed(1)}`).join(' ') + ` L${x(linha[0][1]).toFixed(1)},${H} L0,${H}Z`;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Trecho Norte 1 desenhado a partir da linha de costa real, com ${ps.length} pontos fixos">`;
  s += `<rect width="${W}" height="${H}" fill="#BFD6EE"/><path d="${terra}" fill="#ECE8DC"/>`;
  s += `<polyline points="${costa}" fill="none" stroke="#14191C" stroke-width="9" stroke-linecap="butt"/><polyline points="${costa}" fill="none" stroke="#1F5FBF" stroke-width="5"/>`;
  ps.forEach((p) => {
    const px = x(p.lon), py = y(p.lat);
    s += `<g transform="translate(${(px - 3).toFixed(1)},${(py - 24).toFixed(1)})">${bandeiraSVG(statusPonto(p), 18).replace('<svg', '<svg x="0" y="0"')}</g>`;
    s += `<text x="${(px - 8).toFixed(1)}" y="${(py - 6).toFixed(1)}" font-size="10.5" font-weight="700" text-anchor="end" fill="#14191C">${esc(p.nome)}</text>`;
  });
  s += `<text x="${W - 10}" y="${H - 10}" font-size="10" text-anchor="end" fill="#164A99" font-weight="700">OCEANO ATLÂNTICO</text>`;
  s += `<text x="10" y="${H - 10}" font-size="10" fill="#4A5459">Costa: OpenStreetMap</text>`;
  return s + '</svg>';
}

function render(motivo) {
  if (!raiz) return;
  const c = T1.contrato;
  const serie = serieIndice();
  const atual = serie[serie.length - 1];
  const anterior = serie[serie.length - 2];
  const mudou = store.estado.novoRelatoId != null;
  const rotulos = serie.map((_, i) => dataCurta(MARES[i].data));
  const relatos = store.estado.relatos.filter((r) => pontosT1().some((p) => p.id === r.ponto));
  const validos = relatos.filter((r) => r.nota >= 75).length;
  const recentes = relatos.slice(-3).reverse();
  const repasses = [...(mudou ? [redeSegura.repasse_demo] : []), ...store.estado.repasses];
  const meses = 6;
  const fundo = c.mensal * c.rede_segura_percentual / 100;
  const pagos = store.estado.repasses.reduce((s, r) => s + r.valor, 0);
  const animarDelta = motivo === 'recuo' && indiceAnterior !== atual;
  indiceAnterior = atual;

  raiz.innerHTML = `
    <div class="envolve">
      <div class="cabeca-tela">
        <div>
          <h1 class="titulo-tela" id="titulo-empresa">Painel da empresa contratante</h1>
          <p class="sub-tela">Quem tem condicionante ambiental assina por território monitorado e recebe um indicador contínuo e auditável para licenciamento e ESG.</p>
        </div>
        <span class="rotulo-ex">Contrato simulado</span>
      </div>
      <div class="empresa-grade">
        <section class="bloco indicador" aria-labelledby="eInd">
          <h2 class="titulo-bloco" id="eInd" style="margin-bottom:0">Índice de estabilidade do território</h2>
          <div class="indicador-topo">
            ${mastro(atual, atual >= 75 ? 'var(--bandeira-est)' : atual >= 50 ? 'var(--bandeira-aten)' : 'var(--bandeira-crit)', 'Índice de estabilidade')}
            <div>
              <p class="indicador-num">${atual}<small> de 100</small></p>
              <p class="indicador-faixa">${atual >= 75 ? 'Estável' : atual >= 50 ? 'Em atenção' : 'Crítico'}</p>
              ${mudou ? `<p class="delta${animarDelta ? ' nova' : ''}">Caiu ${anterior - atual} pontos após o relato validado de 09/12</p>` : `<p class="rotulo-ex">Atualizado na maré de ${dataCurta(MARES[serie.length - 1].data)}</p>`}
            </div>
          </div>
          <div class="grafico">${graficoIndice(serie, rotulos, mudou)}</div>
          <p class="indicador-def">100 significa costa sem recuo. Cada metro médio de recuo nos pontos fixos tira 10 pontos. Só entram relatos com nota 75 ou mais.</p>
        </section>

        <section class="bloco" aria-labelledby="eTerr">
          <h2 class="titulo-bloco" id="eTerr">Território contratado · ${esc(T1.nome)}</h2>
          <div class="contrato contrato-empilhado">
            <div class="contrato-mapa">${mapaTrecho()}</div>
            <div class="contrato-dados">
              <div><span>Trecho</span><b>${esc(T1.descricao)}</b></div>
              <div><span>Extensão</span><b>${String(T1.extensao_km).replace('.', ',')} km de costa</b></div>
              <div><span>Assinatura</span><b>${reais(c.mensal)} por mês</b></div>
              <div><span>Desde</span><b>${dataLonga(c.inicio)}</b></div>
              <div><span>Pontos fixos</span><b>${pontosT1().length} com série histórica</b></div>
              <div><span>Cliente</span><b>${esc(c.cliente)}</b></div>
              <div style="grid-column:1/-1"><span>Uso</span><b>${esc(c.condicionante)}</b></div>
            </div>
          </div>
        </section>

        <section class="bloco" aria-labelledby="eRel">
          <h2 class="titulo-bloco" id="eRel">Relatório auditável</h2>
          <div class="rede-saldo">
            <div><b>${relatos.length}</b><span>relatos no trecho</span></div>
            <div><b>${validos}</b><span>com confiança alta</span></div>
            <div><b>${relatos.length ? Math.round(relatos.reduce((s, r) => s + r.nota, 0) / relatos.length) : 0}</b><span>nota média</span></div>
          </div>
          <p class="sub-tela" style="font-size:13px">Cada registro tem identificador, data, hora, coordenadas e os cinco fatores da nota. Nenhum relator é identificado.</p>
          <ul class="avisos" style="margin-top:8px">${recentes.map((r) => `<li class="${r.id === store.estado.novoRelatoId ? 'novo' : ''}">${ic.escudo}<span><span class="hash">${r.id}</span> · ${dataCurta(r.data)} ${r.hora} · nota <span class="nota-pill ${faixaNota(r.nota).id}">${r.nota}</span><small>${esc(r.texto)}</small></span></li>`).join('')}</ul>
          <div class="acoes-rel">
            <button type="button" class="bt" data-acao="pdf">${ic.imprimir} Imprimir ou salvar PDF</button>
            <button type="button" class="bt sec" data-acao="csv">${ic.baixar} Baixar CSV</button>
          </div>
        </section>

        <section class="bloco" aria-labelledby="eRede">
          <h2 class="titulo-bloco" id="eRede">Rede Segura</h2>
          <p class="sub-tela" style="font-size:13.5px;margin-bottom:10px">${c.rede_segura_percentual}% da assinatura volta para ${esc(redeSegura.colonia)} quando o mar leva rancho, rampa ou barraca. A M.A.R.E só faz a ponte.</p>
          <div class="rede-saldo">
            <div><b>${reais(fundo)}</b><span>por mês para o fundo</span></div>
            <div><b>${reais(fundo * meses - pagos)}</b><span>saldo disponível</span></div>
          </div>
          <ul class="rede">${repasses.map((r) => `<li class="${r === redeSegura.repasse_demo ? 'novo' : ''}"><span>${esc(r.motivo)}</span><b>${reais(r.valor)}</b><small>${dataLonga(r.data)} · ${r.status}</small></li>`).join('')}</ul>
          <p class="rotulo-ex" style="margin-top:8px">Simulação: nenhum repasse real foi feito</p>
        </section>

        <section class="bloco largo" aria-labelledby="eProx">
          <h2 class="titulo-bloco" id="eProx">Próximos territórios</h2>
          <ul class="proximos">
            ${territorios.territorios.filter((t) => t.status !== 'contratado').map((t) => `<li><span><b>${esc(t.nome)}</b> · ${esc(t.descricao)}, Ilhéus</span><span>${String(t.extensao_km).replace('.', ',')} km · disponível</span></li>`).join('')}
            ${territorios.proximos.locais.map((l) => `<li><span><b>${esc(l.nome)}</b>, Salvador</span><span>proposta, sem dados</span></li>`).join('')}
          </ul>
        </section>
      </div>
    </div>`;
}
