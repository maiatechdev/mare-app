// Tela Entrar, dentro das abas Gestor e Empresa: aparece enquanto a aba não tem os dados da
// sessão. Um cartão centrado sobre a praia (céu, sol, mar e areia), com a placa azul no topo.
// Pescador e Mapa continuam abertos, sem login.
import { esc } from '../lib/modelo.js';
import { ic } from '../lib/icones.js';
import { entrar, sair, sessao } from '../lib/sessao.js';

const TEXTOS = {
  gestor: {
    titulo: 'Gestor público',
    sub: 'Alertas da orla, pontos fixos e avisos à comunidade.',
    outro: 'Você entrou com uma conta de empresa. Esta área é da gestão pública: entre com a conta dela.',
  },
  empresa: {
    titulo: 'Empresa contratante',
    sub: 'Índice do território contratado e repasses da Rede Segura.',
    outro: 'Você entrou com uma conta de gestor. Esta área é da empresa contratante: entre com a conta dela.',
  },
};

const NOMES_PAPEL = { gestor: 'gestão pública', empresa: 'empresa' };

// Mar visto da areia: horizonte mais fundo no alto, raso perto da praia, espuma na beira.
const BEIRA = 'L1440 196 C1300 206 1180 190 1020 200 S760 214 600 200 S320 188 180 202 S60 208 0 198 Z';
const PRAIA = `<svg class="entrar-mar" viewBox="0 0 1440 240" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 8 C360 4 1080 4 1440 8 ${BEIRA}" fill="var(--mar-3)"/>
  <path d="M0 64 C200 54 380 74 620 64 S1060 52 1260 66 S1400 70 1440 62 ${BEIRA}" fill="var(--mar-2)"/>
  <path d="M0 128 C240 118 470 140 720 130 S1180 116 1440 132 ${BEIRA}" fill="var(--mar-1)"/>
  <path d="M1440 196 C1300 206 1180 190 1020 200 S760 214 600 200 S320 188 180 202 S60 208 0 198" stroke="#fff" stroke-width="3" fill="none" opacity=".92"/>
  <path d="M1440 204 C1300 214 1180 198 1020 208 S760 222 600 208 S320 196 180 210 S60 216 0 206 V240 H1440 Z" fill="var(--areia-2)" opacity=".55"/>
  <path d="M90 40 C170 37 230 42 310 40 M880 30 C960 27 1030 32 1110 30 M420 100 C500 97 560 102 640 100 M1130 92 C1200 89 1260 94 1330 92 M240 160 C320 157 380 162 450 160 M900 168 C980 165 1040 170 1120 168" stroke="#fff" stroke-width="2" fill="none" opacity=".4"/>
</svg>`;

// Faixa com quem está na sessão e o botão Sair. Só aparece na aba do papel da conta: na outra aba,
// a tela Entrar já explica que a área é de outro papel.
export function barraSessao(el, papel) {
  const s = sessao.atual && sessao.atual.papel === papel ? sessao.atual : null;
  el.hidden = !s;
  if (!s) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="envolve sessao-barra">
    <p><span class="sessao-avatar" aria-hidden="true">${esc(iniciais(s.nome))}</span><span class="sessao-quem"><b>${esc(s.nome)}</b><span>${esc(s.organizacao.nome)}</span></span></p>
    <button type="button" class="bt sec" data-sair>Sair</button>
  </div>`;
  el.querySelector('[data-sair]').addEventListener('click', () => sair());
}

function iniciais(nome) {
  return nome.split(/\s+/).filter((p) => p.length > 2 || /^[A-ZÀ-Ú]/.test(p)).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}

// Formulário de entrada. semTerritorio: a empresa entrou, mas não tem trecho contratado.
export function telaEntrar(el, papel, { semTerritorio = false, aoEntrar } = {}) {
  const t = TEXTOS[papel];
  const outroPapel = sessao.atual && sessao.atual.papel !== papel;
  el.innerHTML = `
    <div class="entrar-palco">
      <div class="entrar-fundo" aria-hidden="true"><span class="entrar-sol"></span>${PRAIA}</div>
      <section class="entrar-cartao" aria-labelledby="titulo-entrar-${papel}">
        <header class="entrar-cab">
          <p class="entrar-rotulo">${ic.cadeado}Área restrita</p>
          <h1 class="titulo-tela" id="titulo-entrar-${papel}">${t.titulo}</h1>
        </header>
        <div class="entrar-corpo">
        ${semTerritorio
          ? `<p class="entrar-aviso">Sua empresa ainda não tem território contratado. Quando houver contrato, o índice do trecho e a Rede Segura aparecem aqui.</p>`
          : `<p class="entrar-sub${outroPapel ? ' outro' : ''}">${outroPapel ? t.outro : t.sub}</p>
          <form class="entrar-form" novalidate>
            <label>E-mail<input type="email" name="email" autocomplete="username" inputmode="email" required></label>
            <label>Senha<span class="campo-senha"><input type="password" name="senha" autocomplete="current-password" required><button type="button" class="ver-senha" aria-label="Mostrar senha" aria-pressed="false">${ic.olho}</button></span></label>
            <p class="entrar-erro" role="alert" hidden></p>
            <button type="submit" class="bt">Entrar ${ic.seta}</button>
          </form>`}
        </div>
        <p class="entrar-pe">${ic.escudo}Conexão protegida. A sessão encerra após 8 horas sem uso.</p>
      </section>
    </div>`;
  const form = el.querySelector('form');
  if (!form) return;
  const erro = form.querySelector('.entrar-erro');
  const botao = form.querySelector('button[type="submit"]');
  const ver = form.querySelector('.ver-senha');
  ver.addEventListener('click', () => {
    const mostrar = form.senha.type === 'password';
    form.senha.type = mostrar ? 'text' : 'password';
    ver.setAttribute('aria-pressed', String(mostrar));
    ver.setAttribute('aria-label', mostrar ? 'Esconder senha' : 'Mostrar senha');
    ver.innerHTML = mostrar ? ic.olhoFechado : ic.olho;
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const senha = form.senha.value;
    if (!email || !senha) { mostrarErro('Preencha o e-mail e a senha.'); return; }
    erro.hidden = true;
    botao.disabled = true;
    botao.innerHTML = 'Entrando…';
    const r = await entrar(email, senha);
    botao.disabled = false;
    botao.innerHTML = `Entrar ${ic.seta}`;
    if (!r.ok) { mostrarErro(r.mensagem); form.senha.value = ''; form.senha.focus(); return; }
    aoEntrar?.(sessao.atual.papel, NOMES_PAPEL[sessao.atual.papel]);
  });
  function mostrarErro(msg) { erro.textContent = msg; erro.hidden = false; }
}
