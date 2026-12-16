// Ícones desenhados para o projeto: traço de 2 px, cantos arredondados, 24x24.
const svg = (d, extra = '') => `<svg class="ic" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;

export const ic = {
  conversa: svg('<path d="M4 5h16v11H9l-5 4z"/>'),
  mapa: svg('<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'),
  gestor: svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  empresa: svg('<path d="M3 21V8l6-3v16M9 21h12V10l-6-3"/><path d="M13 13h2M13 17h2"/>'),
  bandeira: svg('<path d="M5 21V3"/><path d="M5 4h12l-3 4 3 4H5"/>'),
  play: svg('<path d="M7 4v16l13-8z" fill="currentColor"/>'),
  pausa: svg('<path d="M8 5v14M16 5v14"/>'),
  repetir: svg('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>'),
  fechar: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  pular: svg('<path d="M5 5l9 7-9 7zM19 5v14"/>'),
  pino: svg('<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
  camera: svg('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  ok: svg('<path d="M5 12.5 10 17 19 7"/>'),
  okDuplo: svg('<path d="M2 12.5 6.5 17 15 7M10 15l2 2 9-10"/>'),
  alerta: svg('<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>'),
  imprimir: svg('<path d="M6 9V3h12v6M6 18H3v-8h18v8h-3"/><path d="M6 14h12v7H6z"/>'),
  baixar: svg('<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>'),
  escudo: svg('<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
  seta: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  onda: svg('<path d="M2 15c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3"/><path d="M2 9c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3"/>'),
  enviar: svg('<path d="M4 12 20 4l-5 16-3-7z"/>'),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
  mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  sino: svg('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>'),
  cadeado: svg('<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
  olho: svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  olhoFechado: svg('<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4.4-1.1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
  camadas: svg('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>'),
};

// Bandeira de guarda-vidas usada no mapa e no mastro da nota.
export function bandeiraSVG(status, tamanho = 28) {
  const cor = { crit: 'var(--bandeira-crit)', aten: 'var(--bandeira-aten)', est: 'var(--bandeira-est)' }[status];
  return `<svg viewBox="0 0 28 36" width="${tamanho}" height="${tamanho * 36 / 28}" aria-hidden="true">
    <path d="M5 2v32" stroke="var(--tinta)" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M6.3 3h18l-4.6 6.2 4.6 6.2h-18z" fill="${cor}" stroke="var(--tinta)" stroke-width="1.6" stroke-linejoin="round"/>
    <ellipse cx="5" cy="34" rx="4" ry="1.4" fill="var(--tinta)" opacity=".35"/>
  </svg>`;
}
