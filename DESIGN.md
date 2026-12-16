---
name: M.A.R.E
description: Monitoramento de erosão costeira lido como sinalização de praia, com placa azul pintada, chão de areia, mar ao fundo e bandeiras de status.
colors:
  placa: "#1F5FBF"
  placa-escura: "#164A99"
  placa-clara: "#DCE8FA"
  areia: "#F1E9D8"
  areia-funda: "#CDB98F"
  chao: "#F6F0E3"
  chao-2: "#ECE3D0"
  papel: "#FFFEFB"
  tinta: "#14191C"
  tinta-2: "#4A5459"
  tinta-3: "#6B7479"
  linha: "#DCD1BA"
  mar: "#BFD6EE"
  mar-1: "#A9CBEB"
  mar-2: "#5E97D0"
  mar-3: "#2F6CA3"
  ceu-1: "#CFE1F4"
  ceu-2: "#F3EEE2"
  sol: "#F9D77E"
  bandeira-crit: "#D8281E"
  bandeira-aten: "#F2B705"
  bandeira-est: "#1E8A4C"
  crit-fundo: "#FBE3E1"
  aten-fundo: "#FDF1CC"
  est-fundo: "#DDF0E4"
  crit-texto: "#A31B13"
  aten-texto: "#7A5A00"
  est-texto: "#146438"
  realce-novo: "#EEF4FD"
typography:
  display:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "84px"
    fontWeight: 700
    lineHeight: 0.82
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.03em"
  title:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "0.03em"
  body:
    fontFamily: "Barlow, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.45
    fontFeature: "tnum"
  label:
    fontFamily: "Barlow, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12.5px"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  selo: "3px"
  placa: "4px"
  placa-pintada: "6px"
  bloco: "8px"
  folha: "12px"
  celular: "18px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "14px"
  bloco: "16px"
  lg: "18px"
components:
  button-primary:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.papel}"
    typography: "{typography.body}"
    rounded: "{rounded.placa}"
    padding: "0 16px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.placa}"
    padding: "0 16px"
    height: "44px"
  button-secondary-hover:
    backgroundColor: "{colors.chao}"
  button-feito:
    backgroundColor: "{colors.est-fundo}"
    textColor: "{colors.est-texto}"
    rounded: "{rounded.placa}"
    height: "44px"
  botao-simular:
    textColor: "{colors.papel}"
    rounded: "{rounded.placa}"
    padding: "0 12px 0 10px"
    height: "44px"
  barra-placa:
    backgroundColor: "{colors.placa}"
    textColor: "{colors.papel}"
    height: "56px"
    padding: "0 12px 0 14px"
  placa-titulo:
    backgroundColor: "{colors.placa}"
    textColor: "{colors.papel}"
    typography: "{typography.headline}"
    rounded: "{rounded.placa-pintada}"
    padding: "9px 18px 10px"
  bloco:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.bloco}"
    padding: "{spacing.bloco}"
  indicador-placa:
    backgroundColor: "{colors.placa}"
    textColor: "{colors.papel}"
    padding: "16px 16px 18px"
  folha-sobre:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.folha}"
    padding: "18px 18px 16px"
  selo-crit:
    backgroundColor: "{colors.crit-fundo}"
    textColor: "{colors.crit-texto}"
    rounded: "{rounded.selo}"
    padding: "3px 9px 3px 6px"
  selo-aten:
    backgroundColor: "{colors.aten-fundo}"
    textColor: "{colors.aten-texto}"
    rounded: "{rounded.selo}"
    padding: "3px 9px 3px 6px"
  selo-est:
    backgroundColor: "{colors.est-fundo}"
    textColor: "{colors.est-texto}"
    rounded: "{rounded.selo}"
    padding: "3px 9px 3px 6px"
  campo-select:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.placa}"
    padding: "0 30px 0 10px"
    height: "44px"
  aba-ativa:
    textColor: "{colors.placa-escura}"
    height: "62px"
---

# Design System: M.A.R.E

## Overview

**Creative North Star: "A Placa de Praia"**

A interface se comporta como a sinalização de uma praia guarnecida, vista em pleno sol. Cada tela abre com uma cena: céu claro, um sol baixo, o mar em três faixas de azul terminando numa linha de espuma, e o título da tela pintado numa placa azul de chapa, com rebites e dois postes de madeira fincados na areia. Por baixo, o chão é areia com grão, os blocos são papel quente, e tinta quase preta desenha as peças. Bandeiras de guarda-vidas dizem o estado de cada trecho: a nota de confiança é a altura de uma bandeira num mastro galvanizado de 0 a 100, e no mapa cada ponto é uma bandeira cravada na beira.

A densidade é de ficha técnica legível no celular: 375 px é o alvo, blocos empilhados com 14 px de respiro, números grandes em Barlow Condensed com algarismos tabulares, rótulos curtos em Barlow. A luz tem direção: vem do alto à esquerda, e toda sombra cai quente, difusa, para baixo e para a direita. O contorno de 2 px em tinta continua dando a forma das peças que importam; a sombra só diz que algo está sob o sol. Cor de status é sinal, não decoração.

A interface é a do produto, não a de um protótipo: nenhuma etiqueta de exemplo ou simulação aparece na tela. O que é real, encenado, exemplo ou proposta é dito uma vez, na folha "Sobre esta versão" e no README. A simulação do relato é um atalho de apresentador, discreto no topo: toca a conversa do pescador e quem apresenta navega pelas abas.

Recusa explícita: o painel azul-petróleo com cartões de KPI genéricos e pinos de mapa padrão.

**Key Characteristics:**
- Cena de abertura em toda tela: céu, sol, mar em camadas com espuma e o título numa placa azul pintada, fincada na areia por dois postes.
- Chão de areia (#F1E9D8) com grão de ruído fractal; blocos em papel quente.
- Sombra de sol: quente, difusa, deslocada para baixo e para a direita. Nunca dura.
- Bandeira recortada (polígono com entalhe em V) como forma assinatura em selos, mastro e marcadores.
- Contorno de 2 px em tinta nas peças principais; borda de 3 px em tinta na placa do topo, na placa do título e no pé do mapa.
- Barlow Condensed caixa-alta para títulos e números; Barlow 500 tabular no texto.

## Colors

Paleta de praia sinalizada: um azul de placa, areia e papel quentes, um céu e um mar em degraus, e três bandeiras reservadas a status.

### Primary
- **Azul Placa** (placa): a barra do topo, a placa do título e o painel do indicador da empresa (em degradê de chapa, #2A6BCC para #1B56AE), a aba ativa, o passo ativo, o avatar e o microfone do celular, o anel de foco, a linha do território contratado.
- **Azul Placa Escuro** (placa-escura): links, texto da aba ativa, nome do remetente nas mensagens.
- **Azul Placa Claro** (placa-clara): fundo de seleção (passo ativo, item de lista selecionado, balão do pescador).

### Secondary
- **Bandeira Vermelha** (bandeira-crit): status crítico, marcador de local, pulso de relato novo, ícone e fita listrada da faixa de alerta, queda do índice, ponto de novidade nas abas.
- **Bandeira Amarela** (bandeira-aten): status de atenção e faixa de modo offline.
- **Bandeira Verde** (bandeira-est): status estável, repasse que acabou de entrar.
- **Fundos e textos de status** (crit-fundo, aten-fundo, est-fundo; crit-texto, aten-texto, est-texto): pares fundo claro mais texto escuro do mesmo matiz, usados em selos, pílulas de nota e no botão "feito"; o texto nunca usa a bandeira pura sobre fundo claro.

### Tertiary (cena)
- **Céu Alto** (ceu-1) e **Céu de Areia** (ceu-2): o degradê vertical do céu da cena, que se dissolve na areia.
- **Sol** (sol): o disco do sol na cena, com halo. É um amarelo pálido e quente, separado da bandeira amarela.
- **Mar 1, 2, 3** (mar-1, mar-2, mar-3): as três faixas de onda da cena, do raso ao fundo; mar-1 também tinge o ícone de onda no chip de maré.
- **Mar** (mar): a água nos mapas (costa salva no app, mapa do contrato) e o lavado azul no topo do cartão da nota.

### Neutral
- **Tinta** (tinta): texto, contornos de 2 e 3 px, botão primário, cabeçalho do celular.
- **Tinta 2** (tinta-2): texto secundário, subtítulos, legendas.
- **Tinta 3** (tinta-3): texto terciário, escala do mastro, abas inativas.
- **Areia** (areia): fundo da página, sempre com o grão (`--grao`, feTurbulence a 16% num tom terra).
- **Areia Funda** (areia-funda): a base de areia do mastro.
- **Chão** (chao): hover de botões secundários, de itens de lista e do fechar da folha.
- **Chão 2** (chao-2): divisores internos de listas, tabelas, fatores e da folha Sobre; trilho das barras de peso.
- **Papel** (papel): superfície dos blocos, abas, campos, popups e folha. Branco quente, nunca #FFF puro.
- **Linha** (linha): divisores estruturais (pesos, legenda da nota, abas no desktop, próximos territórios).
- **Realce Novo** (realce-novo): fundo da linha do histórico ou do aviso que acabou de chegar.

### Named Rules
**The Bandeira Só Para Status Rule.** Vermelho, amarelo e verde existem para dizer crítico, atenção e estável. Não usar como acento decorativo. O sol da cena usa o seu próprio amarelo pálido (sol), nunca a bandeira.

**The Par Fundo e Texto Rule.** Status sobre fundo claro usa sempre o par *-fundo com *-texto, nunca a bandeira pura como cor de texto.

**The Areia Quente Rule.** Neutros são quentes: areia por baixo, papel por cima, linha e sombra em terra. Não voltar ao cinza frio caiado.

## Typography

**Display Font:** Barlow Condensed 600/700 (com Barlow, system-ui)
**Body Font:** Barlow 400 a 700 (com system-ui, -apple-system, Segoe UI)
**Label/Mono Font:** ui-monospace apenas para o hash do relatório auditável.

**Character:** A condensada em caixa-alta é a letra de placa de praia: firme, curta, lida de longe, pintada em branco sobre a chapa azul. A Barlow regular carrega o texto corrido com peso 500 e algarismos tabulares, para que números alinhem em listas, tabelas e indicadores.

### Hierarchy
- **Display** (700, 84px, 0.82, -0.02em): o número da nota ao lado do mastro. O índice da empresa sobe a 104px (0.8) dentro do painel azul; números de apoio em 30px (recuo do detalhe), 22 a 26px (resumos, saldos) e 18px (listas, contagens).
- **Headline** (700, 30px, 1, 0.03em, caixa-alta): o título de tela pintado na placa; 36px a partir de 960px; no mapa, 24px no celular e 30px no desktop. Cabeçalho de detalhe em 24px, título da folha Sobre em 22px, marca na barra em 24px com 0.06em.
- **Title** (700, 18px, 1.15, caixa-alta, 0.03em): título de bloco e de popup; faixa de alerta em 19px, passos em 17px.
- **Body** (500, 15px, 1.45, tnum): texto geral; 15.5px a partir de 960px. Texto secundário em 13.5 a 14.5px; linhas limitadas a 60 a 70ch.
- **Label** (600, 12.5px): abas, legendas, metadados, chip de maré (13px). Cabeçalhos de tabela em 12px 700 caixa-alta 0.03em; rótulo de medida nos cartões do histórico em 11px 600 caixa-alta 0.04em.

### Named Rules
**The Condensada Fala Alto Rule.** Barlow Condensed só aparece em caixa-alta para títulos ou em algarismos grandes. Texto corrido nunca é condensado.

**The Algarismo Tabular Rule.** O corpo inteiro usa `font-variant-numeric: tabular-nums`; números que se comparam precisam alinhar.

**The Letra Pintada Rule.** Letra branca sobre chapa azul (título da placa, índice e título do painel da empresa) ganha um relevo vertical curto em azul-noite (`text-shadow: 0 2px 0 rgba(10,30,70,.35)`; 0 3px 0 no índice de 104px). O relevo é da tinta na chapa: não se aplica a texto sobre areia ou papel.

## Layout

Coluna única no celular, com margem lateral de 14px e conteúdo limitado a 1180px no desktop. Cada tela abre com a cena em largura total (título a 16px do topo, 40px de mar por baixo; 22 e 46px a partir de 960px), seguida do subtítulo e do conteúdo. Blocos se empilham com 14px entre si; dentro deles, padding de 16px. A barra de placa (56px) fica fixa no topo e, abaixo de 960px, as quatro abas ficam numa barra inferior fixa de 62px mais a área segura; o conteúdo reserva esse espaço.

A 720px o contrato vira duas colunas (1.2fr e 1fr) e a folha Sobre deixa de encostar no pé da tela. Abaixo de 720px o histórico do gestor deixa de ser tabela e vira cartões empilhados (data e nota na primeira linha, relato inteiro, medidas com rótulo), mostrando os 4 mais recentes e um botão "Ver histórico completo". A 960px as abas sobem para baixo da placa como faixa horizontal de 52px, o chip de maré aparece na barra, o pescador vira grade de celular (360 a 430px) mais coluna lateral fixa, o gestor vira 380px de lista mais detalhe e a empresa vira duas colunas. Abaixo de 380px o subtítulo da barra some e os filtros quebram em 2 colunas.

O mapa não tem cena: ocupa a largura toda, com altura calculada a partir da viewport e uma borda de 3px em tinta no pé; a placa do título fica sobreposta no canto superior esquerdo, alinhada à coluna de 1180px, com uma etiqueta de lugar logo abaixo. Os tiles de ruas são dessaturados (`saturate(.62) brightness(1.03)`) para que as bandeiras e a linha do contrato liderem; o botão Satélite troca para as imagens da Esri, sem filtro.

## Elevation & Depth

Profundidade de luz de sol: um sol alto à esquerda projeta sombras quentes (terra, não cinza) e difusas para baixo e para a direita, sempre com um fio de 1 a 2px de contato logo abaixo da peça. A forma continua sendo dada pelo contorno em tinta e pelo contraste papel sobre areia; a sombra situa as peças sob o sol. Materiais pequenos ganham volume próprio: a chapa da placa tem brilho em cima e escurecimento embaixo, o mastro é galvanizado em degradê, a bandeira tem dobras de pano e sombra projetada.

### Shadow Vocabulary
- **Sombra** (`box-shadow: 0 1px 0 rgba(84,62,24,.07), 4px 8px 20px -10px rgba(84,62,24,.34)`): blocos, figuras das pranchas, botões e controles do mapa, etiqueta de lugar no mapa.
- **Sombra Alta** (`box-shadow: 0 2px 0 rgba(84,62,24,.08), 10px 18px 36px -16px rgba(64,46,16,.5)`): placa do título, cartão da nota, faixa de alerta, moldura do celular, popup do mapa, folha Sobre.
- **Chapa Pintada** (`box-shadow: inset 0 2px 0 rgba(255,255,255,.22), inset 0 -3px 0 rgba(0,0,0,.12)`): brilho e escurecimento internos da placa do título, somados à Sombra Alta.
- **Sombra de Balão** (`box-shadow: 0 1px 1px rgba(20,25,28,.12)`): mensagens e campo da conversa.
- **Sombra de Pano** (`filter: drop-shadow(3px 4px 3px rgba(20,25,28,.3))`): a bandeira do mastro; o marcador do mapa usa `drop-shadow(0 1px 1px rgba(20,25,28,.35))`.

### Named Rules
**The Sombra de Sol Rule.** Toda sombra cai para baixo e para a direita, em terra quente, com desfoque largo e espalhamento negativo. Não existe sombra dura deslocada nem sombra cinza neutra.

**The Contorno Antes da Sombra Rule.** Uma peça importante ganha 2px de tinta; a sombra apenas acompanha.

## Shapes

Cantos de placa: 4px em botões, campos e controles; 6px na placa pintada do título; 8px nos blocos, popups, e faixa de alerta; 12px na folha Sobre; 3px em selos, pílulas e etiquetas; 18px só na moldura do celular, que tem aro duplo escuro de aparelho. Pílulas totalmente arredondadas ficam no mundo do celular e da barra (chip de maré, campo e microfone do compositor, chip "Relato desta madrugada"). Balões de conversa com 10px e um canto de 3px do lado de quem fala.

A forma assinatura é a bandeira recortada (`clip-path: polygon(0 0, 100% 0, 72% 50%, 100% 100%, 0 100%)`; 78% no entalhe da bandeira do mastro), que aparece no selo de status, no mastro e no marcador do mapa. A placa pintada tem quatro rebites desenhados nos cantos (anel azul-escuro, miolo claro) e, dentro da cena, dois postes de madeira de 7px que descem 34px até a areia. O mar da cena é um SVG de três ondas sobrepostas terminando numa linha de espuma branca. Bordas tracejadas marcam limite ou proposta: a linha de 75 no mastro, o rótulo de território proposto no mapa, a lista de próximos territórios, a separação da transcrição.

## Components

### Buttons
Botões de placa: retos, contornados, de toque largo.
- **Shape:** cantos de placa (4px), altura mínima de 44px, borda de 2px em tinta.
- **Primary:** fundo tinta, texto papel, Barlow 700 15px, padding horizontal de 16px, ícone de 18px.
- **Hover / Focus:** sobe 1px e clareia para #2A3236; ao pressionar desce 1px. Foco com anel de 3px azul placa a 2px de distância. Desabilitado a 45% de opacidade.
- **Secondary:** fundo papel com texto tinta e a mesma borda; hover vai para chão.
- **Feito:** depois de uma ação concluída (equipe avisada), o botão vira o par estável (est-fundo, texto e borda est-texto) e para de responder.
- **Simular relato:** na barra azul, contorno de 1.5px branco a 55%, fundo transparente, Barlow Condensed 700 15px caixa-alta com 0.06em e ícone de 13px; hover ganha véu branco de 12% e borda cheia. Rodando, inverte para fundo branco com ícone vermelho. É o elemento mais quieto da barra.
- **Sobre esta versão:** botão-ícone (i) de 44px sem fundo na barra, em azul-gelo, com véu branco no hover; abre a folha Sobre.

### Chips (selos de status)
- **Style:** bandeira recortada de 10px na cor do texto, seguida do nome do status em 13px 700, sobre o par fundo e texto do status, cantos de 3px.
- **State:** crítico, atenção, estável. A pílula de nota (alta, média, baixa) usa os mesmos pares.
- **Chip de maré (desktop):** pílula de 34px em véu branco de 12% na barra azul, ícone de onda em mar-1, texto 13px com o valor em branco.

### Cards / Containers (blocos)
- **Corner Style:** 8px.
- **Background:** papel sobre areia.
- **Shadow Strategy:** Sombra (ver Elevation & Depth).
- **Border:** 1px em terra translúcida (rgba(84,62,24,.1)); peças de destaque (cartão da nota, faixa de alerta, folha Sobre) trocam para 2px em tinta.
- **Internal Padding:** 16px (14px em faixas e chamadas).

### Inputs / Fields
- **Style:** select de 44px, borda de 2px em tinta, cantos de 4px, fundo papel, seta em SVG desenhada em tinta, rótulo acima em 12px 700 tinta-2.
- **Focus:** anel global de 3px azul placa.

### Navigation (abas)
- **Celular:** barra inferior fixa em papel com borda superior de 2px em tinta, 4 colunas, ícone de 22px sobre rótulo de 12.5px 600 em tinta-3. Ativa: texto azul placa escuro e régua de 4px azul placa no topo.
- **Desktop (960px ou mais):** faixa horizontal sob a placa, borda inferior de 1px em linha, ícone ao lado do rótulo em 15px, régua ativa embaixo.
- **Novidade:** ponto vermelho de 9px com aro branco.
- **Barra de placa:** marca (bandeira branca e nome condensado), subtítulo em azul-gelo, depois chip de maré, botão Sobre e botão Simular relato.

### Cena de abertura (assinatura)
Cabeçalho de toda tela exceto o mapa: céu em degradê vertical (ceu-1 para ceu-2, dissolvendo em transparente), sol de 58px a 13% da direita com halo largo, mar em SVG de 50px (58px no desktop) com três ondas mar-1, mar-2 e mar-3 e linha de espuma, e a placa do título à esquerda. O subtítulo da tela vem logo abaixo, já sobre a areia, em 14px tinta-2 até 60ch.

### Placa do título (assinatura)
Chapa azul em degradê (#2A6BCC, placa, #1B56AE), borda de 3px em tinta, cantos de 6px, quatro rebites pintados, Chapa Pintada mais Sombra Alta, título em headline branco com o relevo da Letra Pintada. Na cena desce em dois postes de madeira até a areia; no mapa flutua sem postes, menor (padding 6px 14px 7px).

### Mastro da Nota (assinatura)
Haste galvanizada de 6px (degradê de aço com brilho a 40%) com tampa escura, adriça de 1px que acompanha a bandeira, base de areia em elipse, escala lateral de 0 a 100 em 11px tinta-3 e linha tracejada no limite de 75. A bandeira recortada de 46 por 30px tem dobras de pano em degradê e Sombra de Pano, sobe até a nota em 1s com a curva padrão e, quando a confiança é alta, tremula uma única vez (1.4s). Ao lado: número display de 84px, faixa textual na cor de texto do status e lista de fatores; fator pendente fica a 55% de opacidade com o valor coberto por hachura diagonal. O cartão tem 2px de tinta, Sombra Alta e um lavado de mar no topo.

### Painel do indicador (empresa)
O topo do bloco do índice é uma placa azul em degradê de chapa com reflexo radial, borda inferior de 3px em tinta, título de bloco branco, mastro fixo com escala em azul-gelo e o índice em display de 104px. A queda do índice aparece num selo vermelho com o número em condensada 18px.

### Bandeira cravada (marcador do mapa)
Cada ponto do mapa é uma bandeira em SVG; um relato novo entra caindo e cravando (0.7s) e ganha um pulso elíptico vermelho na base. A linha do território contratado é tinta de 8px com azul placa de 4px por cima; território proposto é tinta a 55% com tracejado branco.

### Faixa de alerta (gestor)
Bloco de 2px em tinta sobre crit-fundo, com Sombra Alta e uma fita de obra de 7px no topo (listras a -45° em bandeira vermelha e tinta). Ícone branco em quadrado vermelho de 40px, título em condensada caixa-alta 19px, contagem regressiva até a próxima maré grande numa pílula de papel translúcido com ícone de onda azul, e a ação "Avisar equipe do trecho" que vira o botão Feito.

### Conversa (celular)
Moldura de celular (2px tinta, 18px, aro duplo de aparelho) com cabeçalho em degradê de tinta, fundo pontilhado em retícula de 14px, balões de 10px, mensagem de alerta com borda de 2px tinta sobre amarelo claro. No pé, um compositor no estilo do WhatsApp: campo-pílula de 40px em papel com ícone de câmera e microfone redondo azul placa. Antes da simulação, um chip-pílula de 52px "Relato desta madrugada" com botão de play azul e um anel que pulsa convida a tocar.

### Folha Sobre esta versão
`<dialog>` que sobe do pé da tela no celular (centrado a partir de 720px), até 520px, papel com 2px de tinta, cantos de 12px, Sombra Alta, fundo escurecido a 55% em tinta. Lista o que é real, encenado, exemplo e proposta, com divisores em chão-2 e um botão primário "Entendi".

### Abertura (assinatura)
"A maré traz a placa." Na primeira visita da sessão, a tela inteira vira a praia: o sol nasce, as três faixas de mar chegam do fundo ao raso, a espuma se desenha na beira, a placa azul com rebites desce e se finca na areia pelos dois postes (curva com leve rebote), a bandeira da marca sobe no mastro e as letras M.A.R.E entram uma a uma; o nome completo aparece na areia em condensada caixa-alta. A entrada dura cerca de 2,3 s e serve de tela de carga. Quando os dados chegam, a maré sobe de baixo para cima com espuma na frente e revela o app. Um toque pula a espera. Com movimento reduzido, a cena aparece parada e some num esmaecer de 0,25 s. A marcação e o CSS ficam no index.html, com as cores em hex, para pintar antes do CSS do app.

### Entrar (Gestor e Empresa)
Palco da altura da tela visível, entre a barra e as abas, com uma praia vista da areia: céu em degradê, sol com halo, mar em três faixas do fundo (mar-3, no horizonte) ao raso (mar-1), linha de espuma e areia molhada, e por baixo a areia da página. No centro, um cartão de papel de até 400px (420px no desktop) com 2px de tinta, cantos de 8px e Sombra Alta. O topo do cartão é a chapa da placa (degradê, rebites, borda inferior de 3px em tinta) com o rótulo "Área restrita" em azul-gelo e o título da área em headline. Campos de 48px, botão de mostrar a senha dentro do campo, botão primário largo e um rodapé em chão com o escudo em azul placa. Sem etiqueta de exemplo e sem dica de atalho.

## Do's and Don'ts

### Do:
- **Do** abrir toda tela nova com a cena (céu, sol, mar com espuma e a placa do título fincada na areia); no mapa, sobrepor a placa ao mapa.
- **Do** usar a bandeira recortada como forma de status em selos, mastro e mapa.
- **Do** contornar as peças principais com 2px em tinta (#14191C) e deixar os blocos neutros com 1px em terra translúcida.
- **Do** projetar sombras de sol: quentes, difusas, para baixo e para a direita (`--sombra`, `--sombra-alta`).
- **Do** manter alvos de toque com no mínimo 44px.
- **Do** escrever títulos em Barlow Condensed 700 caixa-alta e texto em Barlow 500 com algarismos tabulares.
- **Do** dizer o que é real, encenado, exemplo ou proposta apenas na folha "Sobre esta versão" e no README.
- **Do** usar hachura diagonal para valor ainda não confirmado.
- **Do** respeitar `prefers-reduced-motion`: animações e transições caem para quase zero, repetições param na primeira e o pulso some.

### Don't:
- **Don't** pôr etiquetas de exemplo, simulação ou protótipo na tela (selos, faixas, rótulos tracejados), nem afirmar em qualquer tela que o agente já está em produção.
- **Don't** usar vermelho, amarelo ou verde fora de status.
- **Don't** pôr a bandeira pura como cor de texto sobre fundo claro; use o par *-texto.
- **Don't** voltar ao chão cinza frio ou ao branco puro; o chão é areia com grão e a superfície é papel quente.
- **Don't** montar painel azul-petróleo com cartões de KPI soltos nem pinos genéricos no mapa.
- **Don't** usar sombra dura deslocada nem sombra cinza neutra; a profundidade vem do contorno e da sombra de sol.
- **Don't** usar Barlow Condensed em texto corrido ou em caixa baixa.
- **Don't** dar destaque visual à simulação: o botão Simular relato é contorno discreto, nunca o elemento mais forte da barra.

## Known Drift

Registro honesto do que o build carrega fora do sistema, para não ser copiado:
- **Tamanhos de fonte fora da escala:** o CSS usa muitos degraus intermediários (10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 16, 17, 19, 22, 24, 26px) e a tela da empresa tem `font-size` inline (13px e 13.5px) em dois subtítulos. Ao criar peças novas, usar os papéis da Hierarchy.
- **Hexadecimais fixos nos gráficos SVG:** `graficos.js` repete as bandeiras em hex, usa #C99700 no limiar de atenção e #E8EAE5 (o antigo chão frio) na grade; os mapas do contrato e de reserva usam #ECE8DC para terra e #9AA3A7 para limites; as pranchas e a foto do relato têm paleta própria de ilustração. Ainda não seguem os tokens nem a virada para a areia quente.
- **Hex fixo no CSS:** realce-novo (#EEF4FD) aparece literal em três regras; o degradê da chapa (#2A6BCC, #1B56AE), o tom intermediário do céu (#E3ECF3) e os azuis-gelo da barra e do painel (#D6E3F7, #CFE0F6) não são tokens. A borda dos blocos usa rgba de terra em vez de `--linha`.
- **Sombra dura no logo:** a marca da barra usa `drop-shadow(2px 3px 0 ...)`, sem desfoque. Não é regra; não repetir.
- **Rótulo tracejado no mapa:** o território proposto ainda leva o rótulo "· proposta" em caixa tracejada no mapa; é status comercial do território, não marca de dado de exemplo.
