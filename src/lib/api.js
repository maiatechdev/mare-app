// Chamadas à API da M.A.R.E, no mesmo site (a Vercel e o Vite encaminham /api).
// A sessão fica num cookie HttpOnly que o JavaScript não lê. Para POST e DELETE, o valor do
// cookie XSRF-TOKEN volta no cabeçalho X-XSRF-TOKEN.

const lerToken = () => document.cookie.split('; ').find((c) => c.startsWith('XSRF-TOKEN='))?.slice(11);

async function token(renovar) {
  let t = lerToken();
  if (!t || renovar) {
    await fetch('/api/antiforgery', { credentials: 'same-origin' });
    t = lerToken();
  }
  return t ? decodeURIComponent(t) : '';
}

const SEM_REDE = 'Não foi possível falar com o servidor. Confira a conexão e tente de novo.';

// Devolve { ok, status, dados, mensagem }. Nunca lança: falha de rede vira status 0.
// Um 400 num POST ou DELETE costuma ser token velho (de antes de uma troca de chaves, ou um
// XSRF-TOKEN de outro app no mesmo host): busca um token novo e tenta uma vez mais. Um 400 não
// grava nada, então repetir não duplica dados.
export async function api(metodo, rota, corpo) {
  const r = await chamar(metodo, rota, corpo, false);
  return metodo !== 'GET' && r.status === 400 ? chamar(metodo, rota, corpo, true) : r;
}

async function chamar(metodo, rota, corpo, renovarToken) {
  const opcoes = { method: metodo, credentials: 'same-origin', headers: { Accept: 'application/json' } };
  if (metodo !== 'GET') {
    opcoes.headers['X-XSRF-TOKEN'] = await token(renovarToken);
    if (corpo !== undefined) {
      opcoes.headers['Content-Type'] = 'application/json';
      opcoes.body = JSON.stringify(corpo);
    }
  }
  try {
    const r = await fetch(rota, opcoes);
    const texto = await r.text();
    let dados = null;
    try { dados = texto ? JSON.parse(texto) : null; } catch { dados = null; }
    return { ok: r.ok, status: r.status, dados, mensagem: r.ok ? null : (dados && dados.mensagem) || SEM_REDE };
  } catch {
    return { ok: false, status: 0, dados: null, mensagem: SEM_REDE };
  }
}
