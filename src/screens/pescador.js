// Tela 1: conversa simulada do pescador com o agente M.A.R.E.
import { ic } from '../lib/icones.js';
import { FATORES, faixaNota, explicaFator, somaNota, esc } from '../lib/modelo.js';
import { demo } from '../data/index.js';

let raiz, conversa, passosEl;
let notaEl = null;

const AVATAR = '<svg viewBox="0 0 28 36" aria-hidden="true"><path d="M5 2v32" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M6.3 3h18l-4.6 6.2 4.6 6.2h-18z" fill="#fff"/></svg>';

const PASSOS = [
  ['Relato', 'Áudio, foto e localização pelo WhatsApp.'],
  ['Confirmação', 'O agente transcreve e confirma o que entendeu.'],
  ['Validação', 'Maré, ondas, vizinhos e histórico geram a nota de 0 a 100.'],
  ['Registro', 'O ponto entra no mapa sem o nome de quem relatou.'],
  ['Alerta', 'Aviso do próprio trecho e da próxima maré grande.'],
];

export function montarPescador(el, { aoIniciarDemo }) {
  raiz = el;
  raiz.innerHTML = `
    <div class="envolve">
      <div class="cabeca-tela">
        <div>
          <h1 class="titulo-tela" id="titulo-pescador">Relato pelo WhatsApp</h1>
          <p class="sub-tela">Como o pescador conversa com o agente. Conversa simulada: o agente ainda não está em produção.</p>
        </div>
      </div>
      <div class="pesc">
        <div class="celular" role="region" aria-label="Conversa simulada">
          <div class="celular-topo">
            <span class="avatar">${AVATAR}</span>
            <div><b>Agente M.A.R.E</b><small>Colônia Z-34 · Ilhéus</small></div>
            <span class="rotulo-sim">Simulação</span>
          </div>
          <div class="conversa" id="conversa" aria-live="polite"></div>
        </div>
        <aside class="pesc-lado bloco" aria-label="Os 5 passos">
          <h2 class="titulo-bloco">Do relato ao alerta em 5 passos</h2>
          <ol class="passos" id="passos">${PASSOS.map(([t, d]) => `<li><div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ol>
          <p class="chamada-demo">Toque em <b>Iniciar demo</b> para ver o relato do Seu Jorge, personagem fictício, atravessar as quatro telas em cerca de 40 segundos.</p>
        </aside>
      </div>
    </div>`;
  conversa = raiz.querySelector('#conversa');
  passosEl = raiz.querySelector('#passos');
  conversa.addEventListener('click', (e) => { if (e.target.closest('[data-iniciar]')) aoIniciarDemo(); });
  conversaInicial();
}

export function conversaInicial() {
  conversa.innerHTML = '';
  notaEl = null;
  marcarPasso(-1);
  dia('7 de dezembro');
  agente(`Bom dia! Lembrete da M.A.R.E: maré grande na madrugada de 09/12, preamar às 05h40 (2,4 m, exemplo). Se a água passar da rampa, mande um áudio, uma foto e a localização.`, '07:00');
  dele('Valeu, vou ficar de olho', '07:12');
  dia('Hoje, 9 de dezembro');
  por(`<div class="chat-cta"><p><b>Maré grande desta madrugada.</b> Veja o Seu Jorge, pescador fictício, relatar a erosão na rampa e acompanhe o relato chegar ao mapa, ao gestor e à empresa.</p>
    <button type="button" class="bt" data-iniciar>${ic.play} Iniciar demo</button><small>Cerca de 40 segundos, sem precisar tocar em nada.</small></div>`);
}

export function limparConversa() {
  conversa.innerHTML = '';
  notaEl = null;
  dia('Hoje, 9 de dezembro');
}

export function marcarPasso(i) {
  [...passosEl.children].forEach((li, n) => {
    li.toggleAttribute('data-ativo', n === i);
    li.toggleAttribute('data-feito', n < i);
  });
}

// Durante a nota, a rolagem trava com o cartão no topo para a bandeira ficar à vista.
let travado = false;
export function liberarRolagem() { travado = false; }
const suave = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
function rolar() {
  if (travado) return;
  const ultimo = conversa.lastElementChild;
  if (!ultimo) return;
  const r = ultimo.getBoundingClientRect();
  const limite = window.innerHeight - 190;
  if (r.bottom > limite) window.scrollBy({ top: r.bottom - limite, behavior: suave() });
}
function por(html) { conversa.insertAdjacentHTML('beforeend', html); rolar(); return conversa.lastElementChild; }
const hora = (h, lido = true) => `<span class="hora">${h}${lido ? ic.okDuplo : ''}</span>`;

function dia(t) { por(`<p class="dia">${t}</p>`); }
export function agente(texto, h) { return por(`<div class="msg agente">${esc(texto)}${hora(h, false)}</div>`); }
export function dele(texto, h) { return por(`<div class="msg dele">${esc(texto)}${hora(h)}</div>`); }
export function sistema(texto) { return por(`<p class="msg sistema">${esc(texto)}</p>`); }

export function audio(h) {
  const barras = Array.from({ length: 34 }, (_, i) => `<i style="height:${6 + Math.round(Math.abs(Math.sin(i * 1.7) * 16 + Math.cos(i * .6) * 4))}px;animation-delay:${(i % 7) * .08}s"></i>`).join('');
  return por(`<div class="msg dele"><div class="audio tocando"><span class="audio-bt">${ic.play}</span><span class="onda-audio">${barras}</span><span>0:${demo.audio_s}</span></div>${hora(h)}</div>`);
}
export function transcrever(msgEl) {
  const a = msgEl.querySelector('.audio'); a.classList.remove('tocando');
  a.insertAdjacentHTML('afterend', `<p class="transcricao"><b>Transcrição:</b> “${esc(demo.transcricao)}”</p>`);
  rolar();
}
export function foto(h) {
  return por(`<div class="msg dele"><div class="foto">${cenaRampa()}<span class="rotulo-ex">Ilustração</span></div>${hora(h)}</div>`);
}
export function localizacao(h) {
  return por(`<div class="msg dele"><div class="local">${ic.pino}<div><b>Localização</b><small>São Miguel, Ilhéus · -14,7640, -39,0581</small></div></div>${hora(h)}</div>`);
}
export function digitando() { return por('<div class="digitando" aria-label="Agente digitando"><i></i><i></i><i></i></div>'); }
export function alertaMsg(texto, h) {
  return por(`<div class="msg agente alerta"><span class="quem">${ic.alerta} Alerta do seu trecho</span>${esc(texto)}${hora(h, false)}</div>`);
}

// Cartão da nota com o mastro: a bandeira sobe conforme os fatores fecham.
export function mostrarNota() {
  notaEl = por(`<div class="nota" role="group" aria-label="Nota de confiança">
    <div class="mastro" aria-hidden="true">
      <span class="mastro-pau"></span><span class="mastro-base"></span>
      <span class="mastro-limite" style="bottom:calc(6px + (100% - 12px) * .75)"></span>
      <div class="mastro-escala"><span style="top:6px">100</span><span style="top:calc(6px + (100% - 12px) * .25)">75</span><span style="top:50%">50</span><span style="bottom:0;transform:none">0</span></div>
      <span class="mastro-bandeira" style="bottom:6px"></span>
    </div>
    <div>
      <div class="nota-num"><span data-n>0</span><small>/100</small></div>
      <p class="nota-faixa baixa" data-faixa>Calculando</p>
      <ul class="fatores">${FATORES.map((f) => `<li data-f="${f.id}" data-pendente><span>${f.nome}</span><b>+0</b><small>Aguardando</small></li>`).join('')}</ul>
    </div>
    <p class="nota-legenda">Acima de 75 o relato entra no indicador do território. Abaixo de 50 fica em revisão.</p>
  </div>`);
  const topo = document.querySelector('.placa').getBoundingClientRect().bottom + (document.querySelector('.abas').getBoundingClientRect().top < 120 ? 52 : 0);
  window.scrollBy({ top: notaEl.getBoundingClientRect().top - topo - 8, behavior: suave() });
  travado = true;
  return notaEl;
}

export function atualizarNota(fatores, relato, animar = true) {
  if (!notaEl) mostrarNota();
  const total = somaNota(fatores);
  FATORES.forEach((f) => {
    if (fatores[f.id] == null) return;
    const li = notaEl.querySelector(`[data-f="${f.id}"]`);
    const pendente = f.id === 'vizinhos' && !relato.vizinhos;
    li.toggleAttribute('data-pendente', pendente);
    li.querySelector('b').textContent = `+${fatores[f.id]}`;
    li.querySelector('small').textContent = explicaFator(f.id, relato);
  });
  const faixa = faixaNota(total);
  const nEl = notaEl.querySelector('[data-n]');
  const de = +nEl.textContent;
  contar(nEl, de, total, animar ? 700 : 0);
  const fx = notaEl.querySelector('[data-faixa]');
  fx.className = `nota-faixa ${faixa.id}`;
  fx.textContent = faixa.nome;
  const b = notaEl.querySelector('.mastro-bandeira');
  b.style.bottom = `calc(6px + (100% - 12px) * ${total / 100})`;
  b.style.setProperty('--cor', faixa.id === 'alta' ? 'var(--bandeira-est)' : faixa.id === 'media' ? 'var(--bandeira-aten)' : 'var(--bandeira-crit)');
  notaEl.setAttribute('aria-label', `Nota de confiança ${total} de 100, ${faixa.nome}`);
}

function contar(el, de, ate, ms) {
  if (!ms || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = ate; return; }
  const t0 = performance.now();
  const passo = (t) => {
    const k = Math.min(1, (t - t0) / ms);
    el.textContent = Math.round(de + (ate - de) * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

// Ilustração da rampa do rancho com o aterro levado pela maré.
function cenaRampa() {
  return `<svg viewBox="0 0 320 200" role="img" aria-label="Ilustração: rampa de madeira com o aterro levado pela maré">
    <rect width="320" height="200" fill="#9CC3E6"/>
    <rect y="0" width="320" height="64" fill="#CFE2F3"/>
    <path d="M0 64h320v40c-40 6-80-4-120 2s-90 10-200 2z" fill="#3E7FB8"/>
    <path d="M0 98c50 6 100-4 150 0s110 8 170 2v100H0z" fill="#2F6CA3"/>
    <path d="M0 120c40-6 70 4 110-2s70-12 110-4" stroke="#fff" stroke-width="3" fill="none" opacity=".75"/>
    <path d="M0 150 C60 132 120 128 170 136 S260 150 320 140 V200 H0z" fill="#E3CF9E"/>
    <path d="M150 200 L178 136 L196 138 L196 200z" fill="#B99B66"/>
    <path d="M170 136c10-12 28-14 40-6l-6 14z" fill="#8C744A"/>
    <g stroke="#5E4426" stroke-width="5" stroke-linecap="round"><path d="M112 168 L232 120"/><path d="M118 182 L238 134"/></g>
    <g stroke="#5E4426" stroke-width="4"><path d="M140 172v22M180 150v40M220 134v18"/></g>
    <path d="M206 128 L238 116 L250 126 L214 142z" fill="#7A5A33"/>
    <path d="M250 96h46v30h-46z" fill="#D9D2C2" stroke="#5E4426" stroke-width="2"/><path d="M244 98 L273 80 L302 98z" fill="#A4442F"/>
    <path d="M24 176c14-6 30-6 44 0" stroke="#14191C" stroke-width="2" fill="none" opacity=".35"/>
    <path d="M40 160 h50 l-8 10 h-34z" fill="#C2492E" stroke="#14191C" stroke-width="1.5"/>
  </svg>`;
}
