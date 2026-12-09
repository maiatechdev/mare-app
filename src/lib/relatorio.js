// Relatórios imprimíveis (salvar em PDF pelo navegador) e exportação CSV.
import { store } from './store.js';
import { MARES, NOMES_STATUS, statusPonto, recuoAtual, metros, dataLonga, dataCurta, faixaNota, FATORES, esc, reais } from './modelo.js';

const HOJE = '09/12/2026';

function tabelaPontos(pontos) {
  const n = Math.max(...pontos.map((p) => p.recuo.length));
  return `<table><thead><tr><th>Ponto</th>${MARES.slice(0, n).map((m) => `<th class="num">${dataCurta(m.data)}</th>`).join('')}<th>Status</th></tr></thead><tbody>
    ${pontos.map((p) => `<tr><td>${esc(p.nome)} (${esc(p.praia)})</td>${Array.from({ length: n }, (_, i) => `<td class="num">${p.recuo[i] != null ? metros(p.recuo[i]) : ''}</td>`).join('')}<td>${NOMES_STATUS[statusPonto(p)]}</td></tr>`).join('')}
  </tbody></table>`;
}

function tabelaRelatos(relatos) {
  return `<table><thead><tr><th>Registro</th><th>Data</th><th>Ponto</th><th>Relato</th>${FATORES.map((f) => `<th class="num">${f.nome}</th>`).join('')}<th class="num">Nota</th></tr></thead><tbody>
    ${relatos.map((r) => {
      const p = store.estado.pontos.find((x) => x.id === r.ponto);
      return `<tr><td>${r.id}</td><td>${dataCurta(r.data)} ${r.hora}</td><td>${esc(p.nome)}</td><td>${esc(r.texto)}</td>${FATORES.map((f) => `<td class="num">${r.fatores[f.id]}</td>`).join('')}<td class="num">${r.nota}</td></tr>`;
    }).join('')}
  </tbody></table>`;
}

function imprimir(html) {
  const el = document.getElementById('impressao');
  el.innerHTML = html;
  window.print();
}

export function imprimirRelatorioTrecho(praia) {
  const pontos = store.estado.pontos.filter((p) => p.praia === praia);
  const relatos = store.estado.relatos.filter((r) => pontos.some((p) => p.id === r.ponto)).slice().reverse();
  const crit = pontos.filter((p) => statusPonto(p) === 'crit');
  imprimir(`
    <h1>Relatório do trecho: ${esc(praia)}</h1>
    <p>Gerado em ${HOJE} · Piloto zona norte de Ilhéus · Para prefeituras, Estado e Defesa Civil</p>
    <p class="marca-ex">Protótipo M.A.R.E. Todos os dados deste relatório são exemplos para demonstração.</p>
    <h2>Resumo</h2>
    <p>${pontos.length} ponto(s) monitorado(s), ${crit.length} crítico(s). Maior recuo acumulado desde 15/06/2026: ${metros(Math.max(...pontos.map(recuoAtual)))}.</p>
    ${crit.map((p) => `<p><strong>${esc(p.nome)}</strong>: ${metros(recuoAtual(p))} de recuo acumulado.</p>`).join('')}
    <h2>Recuo acumulado por maré grande</h2>${tabelaPontos(pontos)}
    <h2>Relatos e nota de confiança</h2>${tabelaRelatos(relatos)}
    <h2>Fontes</h2><p>Relatos da comunidade pelo agente M.A.R.E (simulado) · Tábua de marés da Marinha · Ondas Copernicus Marine · Coordenadas OpenStreetMap.</p>`);
}

export function imprimirRelatorioAuditavel(t, indice) {
  const pontos = store.estado.pontos.filter((p) => p.trecho === t.id);
  const relatos = store.estado.relatos.filter((r) => pontos.some((p) => p.id === r.ponto)).slice().reverse();
  const validos = relatos.filter((r) => r.nota >= 75).length;
  imprimir(`
    <h1>Relatório auditável · ${esc(t.nome)}</h1>
    <p>${esc(t.descricao)} · ${String(t.extensao_km).replace('.', ',')} km · Gerado em ${HOJE}</p>
    <p class="marca-ex">Contrato, cliente, valores e relatos são simulação para demonstração. Não há contrato real.</p>
    <h2>Indicador do território</h2>
    <p>Índice de estabilidade costeira: <strong>${indice}/100</strong> (100 = sem recuo; cada metro médio de recuo nos pontos fixos reduz 10 pontos).</p>
    <p>${relatos.length} relatos no período, ${validos} com confiança alta (nota 75 ou mais). Cada registro tem identificador único, data, hora e fatores da nota.</p>
    <h2>Pontos fixos</h2>${tabelaPontos(pontos)}
    <h2>Trilha de evidências</h2>${tabelaRelatos(relatos)}
    <h2>Rede Segura</h2>
    <p>${t.contrato.rede_segura_percentual}% da mensalidade (${reais(t.contrato.mensal * t.contrato.rede_segura_percentual / 100)}/mês) vai para apoio às colônias quando o mar leva rancho, rampa ou barraca.</p>
    ${store.estado.repasses.map((r) => `<p>${dataLonga(r.data)}: ${esc(r.motivo)} · ${reais(r.valor)}</p>`).join('')}
    <h2>Metodologia e fontes</h2>
    <p>Nota de confiança de 0 a 100: localização (até 20), maré no horário pela tábua da Marinha (até 25), altura de onda pelo Copernicus Marine (até 20), confirmações de vizinhos (até 20) e histórico do ponto (até 15). Nenhum relator é identificado.</p>`);
}

export function baixarCSV(t) {
  const pontos = store.estado.pontos.filter((p) => p.trecho === t.id);
  const relatos = store.estado.relatos.filter((r) => pontos.some((p) => p.id === r.ponto));
  const cab = ['registro', 'data', 'hora', 'ponto', 'praia', 'latitude', 'longitude', 'relato', ...FATORES.map((f) => f.id), 'nota', 'faixa', 'exemplo'];
  const linhas = relatos.map((r) => {
    const p = pontos.find((x) => x.id === r.ponto);
    return [r.id, r.data, r.hora, p.nome, p.praia, p.lat, p.lon, r.texto, ...FATORES.map((f) => r.fatores[f.id]), r.nota, faixaNota(r.nota).nome, 'sim'];
  });
  const csv = [cab, ...linhas].map((l) => l.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `mare-${t.id.toLowerCase()}-evidencias-exemplo.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
