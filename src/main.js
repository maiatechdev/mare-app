// Entrada do app. Os dados precisam estar carregados antes de montar as telas (modelo.js e as
// telas leem os exports de data/index.js ao importar), então o resto do app só é importado
// depois de carregarDados().
import './styles.css';
import { aplicarPublico, aplicarGestor, aplicarEmpresa } from './data/index.js';
import { api } from './lib/api.js';
import { fecharAbertura } from './lib/abertura.js';

const pescador = document.getElementById('tela-pescador');
pescador.innerHTML = '<p class="carregando" role="status">Carregando os dados da orla…</p>';

// Devolve a sessão aberta (ou null), com os dados do papel dela já aplicados.
async function carregarDados() {
  // A comparação fica aqui, literal, para o build sem plano B nem gerar o pedaço com os JSON.
  if (import.meta.env.VITE_API_SIMULADA === 'true') {
    const s = await import('./data/simulada.js');
    aplicarPublico(s.publico);
    aplicarGestor(s.gestor);
    aplicarEmpresa(s.empresa);
    return null;
  }
  const [publico, sessao] = await Promise.all([api('GET', '/api/publico'), api('GET', '/api/sessao')]);
  if (!publico.ok) throw new Error(publico.mensagem);
  aplicarPublico(publico.dados);
  if (!sessao.ok) return null;
  const gestor = sessao.dados.papel === 'gestor';
  const r = await api('GET', gestor ? '/api/gestor' : '/api/empresa');
  if (!r.ok) return null;
  (gestor ? aplicarGestor : aplicarEmpresa)(r.dados);
  return sessao.dados;
}

function falha(mensagem) {
  pescador.innerHTML = `<div class="envolve"><div class="bloco falha-carga" role="alert">
    <p><b>Não foi possível carregar os dados.</b> ${mensagem}</p>
    <button type="button" class="bt" id="tentarDeNovo">Tentar de novo</button></div></div>`;
  document.getElementById('tentarDeNovo').addEventListener('click', () => location.reload());
}

carregarDados()
  .then((sessao) => import('./app.js').then((app) => app.iniciar(sessao)))
  .catch((e) => falha(e.message))
  .finally(fecharAbertura);
