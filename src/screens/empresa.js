// Tela 4: empresa contratante. Prova o modelo de negócio: território,
// indicador auditável e repasses da Rede Segura.
import { store } from '../lib/store.js';
import { territorios, redeSegura, carregado } from '../data/index.js';
import { MARES, indiceTerritorio, statusPonto, metros, reais, dataLonga, dataCurta, faixaNota, esc } from '../lib/modelo.js';
import { graficoIndice, mastro, recorteTrecho } from '../lib/graficos.js';
import { bandeiraSVG, ic } from '../lib/icones.js';
import { imprimirRelatorioAuditavel, baixarCSV } from '../lib/relatorio.js';
import { cena } from '../lib/cena.js';

let raiz;
let indiceAnterior = null;

// Território contratado pela empresa da sessão (na demo, o Trecho Pituba).
const T = () => territorios.territorios.find((t) => t.id === carregado.territoriosDaEmpresa[0]);

export function montarEmpresa(el) {
  raiz = el;
  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('[data-acao]');
    if (!b) return;
    if (b.dataset.acao === 'pdf') imprimirRelatorioAuditavel(T(), indiceAtual());
    if (b.dataset.acao === 'csv') baixarCSV(T());
  });
  store.ouvir((_, motivo) => render(motivo));
  render();
}

const pontosT1 = () => store.estado.pontos.filter((p) => p.trecho === T().id);
const indiceAtual = () => indiceTerritorio(pontosT1());

function serieIndice() {
  const ps = pontosT1();
  const n = Math.max(...ps.map((p) => p.recuo.length));
  return Array.from({ length: n }, (_, i) => indiceTerritorio(ps, i));
}

function render(motivo) {
  // Sem o contrato na memória (a sessão saiu), a aba mostra a tela Entrar: nada a desenhar.
  if (!raiz || !T()?.contrato) return;
  const c = T().contrato;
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
    ${cena('empresa', 'Empresa contratante', 'Quem tem condicionante ambiental assina por território monitorado e recebe um indicador contínuo e auditável para licenciamento e ESG.')}
    <div class="envolve">
      <div class="empresa-grade">
        <div class="coluna">
        <section class="bloco indicador o1" aria-labelledby="eInd">
          <div class="indicador-placa">
            <h2 class="titulo-bloco" id="eInd">Índice de estabilidade · ${esc(T().nome)}</h2>
            <div class="indicador-topo">
              ${mastro(atual, atual >= 75 ? 'var(--bandeira-est)' : atual >= 50 ? 'var(--bandeira-aten)' : 'var(--bandeira-crit)', 'Índice de estabilidade')}
              <div>
                <p class="indicador-num">${atual}<small>/100</small></p>
                <p class="indicador-faixa"><span class="selo ${atual >= 75 ? 'est' : atual >= 50 ? 'aten' : 'crit'}">${atual >= 75 ? 'Estável' : atual >= 50 ? 'Em atenção' : 'Crítico'}</span></p>
                ${mudou ? `<p class="delta${animarDelta ? ' nova' : ''}"><b>−${anterior - atual}</b> após o relato validado de 09/12 no Calçadão da Pituba</p>` : `<p class="atualizado">Atualizado na maré de ${dataCurta(MARES[serie.length - 1].data)}</p>`}
              </div>
            </div>
          </div>
          <div class="grafico">${graficoIndice(serie, rotulos, mudou)}</div>
          <p class="indicador-def">100 significa costa sem recuo. Cada metro médio de recuo nos pontos fixos tira 10 pontos. Só entram relatos com nota 75 ou mais.</p>
        </section>

        <section class="bloco o3" aria-labelledby="eRel">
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
        </div>
        <div class="coluna">
        <section class="bloco o2" aria-labelledby="eTerr">
          <h2 class="titulo-bloco" id="eTerr">Território contratado · ${esc(T().nome)}</h2>
          <div class="contrato contrato-empilhado">
            <figure class="contrato-mapa">${recorteTrecho(T(), pontosT1(), statusPonto)}<figcaption>Imagem de satélite © Esri, Maxar, Earthstar Geographics · costa © OpenStreetMap</figcaption></figure>
            <div class="contrato-dados">
              <div><span>Trecho</span><b>${esc(T().descricao)}</b></div>
              <div><span>Extensão</span><b>${String(T().extensao_km).replace('.', ',')} km de costa</b></div>
              <div><span>Assinatura</span><b>${reais(c.mensal)} por mês</b></div>
              <div><span>Desde</span><b>${dataLonga(c.inicio)}</b></div>
              <div><span>Pontos fixos</span><b>${pontosT1().length} com série histórica</b></div>
              <div><span>Assinante</span><b>${esc(c.cliente)}</b></div>
              <div style="grid-column:1/-1"><span>Uso</span><b>${esc(c.condicionante)}</b></div>
            </div>
          </div>
        </section>

        <section class="bloco o4" aria-labelledby="eRede">
          <h2 class="titulo-bloco" id="eRede">Rede Segura</h2>
          <p class="sub-tela" style="font-size:13.5px;margin-bottom:10px">${c.rede_segura_percentual}% da assinatura volta para ${esc(redeSegura.colonia)} quando o mar leva rancho, rampa ou barraca. A M.A.R.E só faz a ponte.</p>
          <div class="rede-saldo">
            <div><b>${reais(fundo)}</b><span>por mês para o fundo</span></div>
            <div><b>${reais(fundo * meses - pagos)}</b><span>saldo disponível</span></div>
          </div>
          <ul class="rede">${repasses.map((r) => `<li class="${r === redeSegura.repasse_demo ? 'novo' : ''}"><span>${esc(r.motivo)}</span><b>${reais(r.valor)}</b><small>${dataLonga(r.data)} · <span class="st-${r.status === 'pago' ? 'pago' : 'proposto'}">${r.status}</span></small></li>`).join('')}</ul>
        </section>

        </div>
        <section class="bloco largo" aria-labelledby="eProx">
          <h2 class="titulo-bloco" id="eProx">Próximos territórios</h2>
          <p class="sub-tela" style="font-size:13.5px;margin-bottom:6px">A expansão começa pela orla de Salvador, segue para Ilhéus e depois para o resto da costa baiana.</p>
          <ul class="proximos">
            ${territorios.territorios.filter((t) => t.status !== 'contratado').map((t) => `<li><span><b>${esc(t.nome)}</b> · ${esc(t.descricao)}, Salvador</span><span>${String(t.extensao_km).replace('.', ',')} km · disponível</span></li>`).join('')}
            ${territorios.proximos.locais.map((l) => `<li><span><b>${esc(l.nome)}</b>, ${esc(l.detalhe)}</span><span>${esc(l.etapa)}</span></li>`).join('')}
          </ul>
        </section>
      </div>
    </div>`;
}
