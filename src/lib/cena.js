// Cabeçalho de cada tela: a placa do título fincada na areia, com o mar e o sol atrás.
// O mar termina numa linha de espuma; abaixo dela aparece a própria areia da página.
const ONDA_PRAIA = 'V52 C1320 56 1180 49 1040 53 S780 58 640 52 S330 48 200 54 S60 56 0 52 Z';

const MAR = `<svg class="cena-mar" viewBox="0 0 1440 64" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 14 C160 8 320 20 520 14 S880 6 1080 14 S1340 22 1440 12 ${ONDA_PRAIA}" fill="var(--mar-1)"/>
  <path d="M0 26 C220 19 420 34 640 27 S1020 18 1220 28 S1400 32 1440 26 ${ONDA_PRAIA}" fill="var(--mar-2)"/>
  <path d="M0 38 C260 32 500 46 760 39 S1220 31 1440 41 ${ONDA_PRAIA}" fill="var(--mar-3)"/>
  <path d="M1440 52 C1320 56 1180 49 1040 53 S780 58 640 52 S330 48 200 54 S60 56 0 52" stroke="#fff" stroke-width="2.4" fill="none" opacity=".9"/>
  <path d="M0 33 C90 31 160 35 240 33 M560 44 C640 42 700 46 780 44 M1010 22 C1090 20 1150 24 1220 22" stroke="#fff" stroke-width="1.4" fill="none" opacity=".45"/>
</svg>`;

export function cena(id, titulo, sub) {
  return `<header class="cena">
    <div class="cena-ceu" aria-hidden="true"><span class="cena-sol"></span>${MAR}</div>
    <div class="envolve cena-conteudo">
      <div class="placa-titulo"><h1 class="titulo-tela" id="titulo-${id}">${titulo}</h1></div>
    </div>
  </header>
  ${sub ? `<div class="envolve cena-sub"><p class="sub-tela">${sub}</p></div>` : ''}`;
}
