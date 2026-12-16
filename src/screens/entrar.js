// Tela Entrar, dentro das abas Gestor e Empresa: aparece enquanto a aba não tem os dados da
// sessão. Pescador e Mapa continuam abertos, sem login.
import { cena } from '../lib/cena.js';
import { esc } from '../lib/modelo.js';
import { entrar, sair, sessao } from '../lib/sessao.js';

const TEXTOS = {
  gestor: {
    titulo: 'Gestor público',
    sub: 'Entre com a conta da gestão pública para ver alertas, pontos fixos e avisos à comunidade.',
    outro: 'Você entrou com uma conta de empresa. Esta área é da gestão pública: entre com a conta dela.',
  },
  empresa: {
    titulo: 'Empresa contratante',
    sub: 'Entre com a conta da empresa para ver o índice do território contratado e a Rede Segura.',
    outro: 'Você entrou com uma conta de gestor. Esta área é da empresa contratante: entre com a conta dela.',
  },
};

const NOMES_PAPEL = { gestor: 'gestão pública', empresa: 'empresa' };

// Faixa com quem está na sessão e o botão Sair.
export function barraSessao(el) {
  const s = sessao.atual;
  el.hidden = !s;
  if (!s) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="envolve sessao-barra">
    <p>${s.demonstracao ? 'Demonstração · ' : ''}<b>${esc(s.nome)}</b><span> · ${esc(s.organizacao.nome)}</span></p>
    <button type="button" class="bt sec" data-sair>Sair</button>
  </div>`;
  el.querySelector('[data-sair]').addEventListener('click', () => sair());
}

// Formulário de entrada. semTerritorio: a empresa entrou, mas não tem trecho contratado.
export function telaEntrar(el, papel, { semTerritorio = false, aoEntrar } = {}) {
  const t = TEXTOS[papel];
  const outroPapel = sessao.atual && sessao.atual.papel !== papel;
  el.innerHTML = `
    ${cena(`entrar-${papel}`, t.titulo, '')}
    <div class="envolve">
      <section class="bloco entrar" aria-labelledby="titulo-entrar-${papel}">
        ${semTerritorio
          ? `<p class="entrar-aviso">Sua empresa ainda não tem território contratado. Quando houver contrato, o índice do trecho e a Rede Segura aparecem aqui.</p>`
          : `<p class="sub-tela">${outroPapel ? t.outro : t.sub}</p>
        <form class="entrar-form" novalidate>
          <label>E-mail<input type="email" name="email" autocomplete="username" inputmode="email" required></label>
          <label>Senha<input type="password" name="senha" autocomplete="current-password" required></label>
          <p class="entrar-erro" role="alert" hidden></p>
          <button type="submit" class="bt">Entrar</button>
        </form>
        <p class="entrar-dica">Para ver sem conta, toque em <b>Apresentar</b> no topo.</p>`}
      </section>
    </div>`;
  const form = el.querySelector('form');
  if (!form) return;
  const erro = form.querySelector('.entrar-erro');
  const botao = form.querySelector('button');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const senha = form.senha.value;
    if (!email || !senha) { mostrarErro('Preencha o e-mail e a senha.'); return; }
    botao.disabled = true;
    botao.textContent = 'Entrando…';
    const r = await entrar(email, senha);
    botao.disabled = false;
    botao.textContent = 'Entrar';
    if (!r.ok) { mostrarErro(r.mensagem); form.senha.value = ''; form.senha.focus(); return; }
    aoEntrar?.(sessao.atual.papel, NOMES_PAPEL[sessao.atual.papel]);
  });
  function mostrarErro(msg) { erro.textContent = msg; erro.hidden = false; }
}
