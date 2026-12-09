---
name: M.A.R.E
description: Monitoramento de erosão costeira lido como sinalização de praia, com placa azul, chão caiado e bandeiras de status.
colors:
  placa: "#1F5FBF"
  placa-escura: "#164A99"
  placa-clara: "#DCE8FA"
  chao: "#F3F4F1"
  chao-2: "#E8EAE5"
  papel: "#FFFFFF"
  tinta: "#14191C"
  tinta-2: "#4A5459"
  tinta-3: "#6B7479"
  linha: "#D3D7D1"
  mar: "#BFD6EE"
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
    fontSize: "52px"
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "0.01em"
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
  bloco: "8px"
  celular: "14px"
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
  barra-placa:
    backgroundColor: "{colors.placa}"
    textColor: "{colors.papel}"
    height: "56px"
    padding: "0 12px 0 14px"
  bloco:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.bloco}"
    padding: "{spacing.bloco}"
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

A interface se comporta como a sinalização de uma praia guarnecida: uma placa azul no topo com letra branca condensada em caixa-alta, um chão caiado e frio por baixo, tinta quase preta desenhando as peças, e bandeiras de guarda-vidas que dizem o estado de cada trecho. A nota de confiança não é um número solto num cartão: é a altura de uma bandeira num mastro de 0 a 100, e no mapa cada ponto é uma bandeira cravada na beira.

A densidade é de ficha técnica legível no celular: 375 px é o alvo, blocos brancos empilhados com 14 px de respiro, números grandes em Barlow Condensed com algarismos tabulares, rótulos curtos em Barlow. O sistema é plano e gráfico, com contorno de 2 px em tinta nas peças que importam e sombra apenas suave para destacar o que flutua. Cor de status é sinal, não decoração.

Recusa explícita: o painel azul-petróleo com cartões de KPI genéricos e pinos de mapa padrão.

**Key Characteristics:**
- Barra de placa azul fixa no topo, com borda inferior de 3 px em tinta.
- Bandeira recortada (polígono com entalhe em V) como forma assinatura em selos, mastro e marcadores.
- Contorno de 2 px em tinta nas peças principais; 1 px em linha cinza nos blocos neutros.
- Hachura diagonal para fator ainda não confirmado.
- Barlow Condensed caixa-alta para títulos e números; Barlow 500 tabular no texto.

## Colors

Paleta de sinalização: um azul de placa, neutros caiados e frios, e três bandeiras reservadas a status.

### Primary
- **Azul Placa** (placa): a barra do topo, a aba ativa, o passo ativo, o balão do pescador (em sua versão clara), o avatar, o anel de foco e a linha do índice da empresa. É a cor da instituição, não da ação.
- **Azul Placa Escuro** (placa-escura): links, texto da aba ativa, nome do remetente nas mensagens.
- **Azul Placa Claro** (placa-clara): fundo de seleção (passo ativo, item de lista selecionado, balão do pescador).

### Secondary
- **Bandeira Vermelha** (bandeira-crit): status crítico, marcador de local, pulso de relato novo, ícone da faixa de alerta, ponto de novidade nas abas.
- **Bandeira Amarela** (bandeira-aten): status de atenção, faixa de modo offline, barra de progresso e título da demo, selo "simulação" no celular.
- **Bandeira Verde** (bandeira-est): status estável.
- **Fundos e textos de status** (crit-fundo, aten-fundo, est-fundo; crit-texto, aten-texto, est-texto): pares fundo claro mais texto escuro do mesmo matiz, usados em selos e pílulas de nota; o texto nunca usa a bandeira pura sobre fundo claro.

### Neutral
- **Tinta** (tinta): texto, contornos de 2 px, botão primário, barra da demo, cabeçalho do celular.
- **Tinta 2** (tinta-2): texto secundário, subtítulos, legendas.
- **Tinta 3** (tinta-3): texto terciário, escala do mastro, abas inativas.
- **Chão Caiado** (chao): fundo da página.
- **Chão 2** (chao-2): faixa do aviso de simulação, divisores internos de listas e tabelas.
- **Papel** (papel): superfície dos blocos, abas, campos.
- **Linha** (linha): borda de 1 px dos blocos e divisores estruturais.
- **Mar** (mar): água no mapa Leaflet e no mapa do contrato.
- **Realce Novo** (realce-novo): fundo da linha, aviso ou repasse que acabou de chegar durante a demo.

### Named Rules
**The Bandeira Só Para Status Rule.** Vermelho, amarelo e verde existem para dizer crítico, atenção e estável. Não usar como acento decorativo; a única exceção construída é o amarelo como cor da própria demo guiada (progresso, título, selo de simulação).

**The Par Fundo e Texto Rule.** Status sobre fundo claro usa sempre o par *-fundo com *-texto, nunca a bandeira pura como cor de texto.

## Typography

**Display Font:** Barlow Condensed 600/700 (com Barlow, system-ui)
**Body Font:** Barlow 400 a 700 (com system-ui, -apple-system, Segoe UI)
**Label/Mono Font:** ui-monospace apenas para o hash do relatório auditável.

**Character:** A condensada em caixa-alta é a letra de placa de praia: firme, curta, lida de longe. A Barlow regular carrega o texto corrido com peso 500 e algarismos tabulares, para que números alinhem em listas, tabelas e KPIs.

### Hierarchy
- **Display** (700, 52px, 0.9): o número da nota no cartão do mastro; 44px no indicador da empresa, 30px nos KPIs, 22 a 26px nos resumos.
- **Headline** (700, 28px, 1.05, caixa-alta): título de cada tela. 24px para o cabeçalho de detalhe e a marca na placa (24px, espaçamento 0.06em).
- **Title** (700, 18px, 1.15, caixa-alta, 0.03em): título de bloco, título de popup, faixa de alerta (19px), passos (17px).
- **Body** (500, 15px, 1.45, tnum): texto geral; 15.5px a partir de 960px. Texto secundário em 13.5 a 14.5px; linhas limitadas a 60 a 70ch.
- **Label** (600, 12.5px): abas, legendas, metadados. Cabeçalhos de tabela em 12px 700 caixa-alta 0.03em.

### Named Rules
**The Condensada Fala Alto Rule.** Barlow Condensed só aparece em caixa-alta para títulos ou em algarismos grandes. Texto corrido nunca é condensado.

**The Algarismo Tabular Rule.** O corpo inteiro usa `font-variant-numeric: tabular-nums`; números que se comparam precisam alinhar.

## Layout

Coluna única no celular, com margem lateral de 14px e conteúdo limitado a 1180px no desktop. Blocos se empilham com 14px entre si; dentro deles, padding de 16px. A barra de placa (56px) fica fixa no topo e, abaixo de 960px, as quatro abas ficam numa barra inferior fixa de 62px mais a área segura; o conteúdo reserva esse espaço e mais 112px quando a barra da demo está aberta.

A 720px os KPIs passam de 2 para 4 colunas e o contrato vira duas colunas (1.2fr e 1fr). A 960px as abas sobem para baixo da placa como faixa horizontal de 52px, o pescador vira grade de celular (360 a 430px) mais coluna lateral fixa, o gestor vira 380px de lista mais detalhe e a empresa vira duas colunas. Abaixo de 380px o subtítulo da placa some e os filtros quebram em 2 colunas.

O mapa ocupa a largura toda, entre duas bordas de 2px em tinta, com altura calculada a partir da viewport.

## Elevation & Depth

Sistema plano com sombra suave e difusa como reforço, nunca como estrutura: a forma é dada pelo contorno em tinta e pelo contraste papel sobre chão. A sombra só separa o que está acima do fluxo.

### Shadow Vocabulary
- **Sombra** (`box-shadow: 0 1px 2px rgba(20,25,28,.08), 0 6px 16px -8px rgba(20,25,28,.18)`): blocos, faixa de alerta, botões do mapa, botão da demo.
- **Sombra Alta** (`box-shadow: 0 2px 4px rgba(20,25,28,.1), 0 18px 36px -14px rgba(20,25,28,.35)`): moldura do celular, popup do mapa, barra da demo.
- **Sombra de Balão** (`box-shadow: 0 1px 1px rgba(20,25,28,.12)`): mensagens da conversa.

### Named Rules
**The Contorno Antes da Sombra Rule.** Uma peça importante ganha 2px de tinta; a sombra apenas acompanha. Não existe sombra dura deslocada.

## Shapes

Cantos de placa: 4px em botões, campos e controles; 8px nos blocos, popups e na barra da demo; 3px em selos, pílulas e etiquetas; 14px só na moldura do celular simulado; balões de conversa com 10px e um canto de 3px do lado de quem fala. A forma assinatura é a bandeira recortada (`clip-path: polygon(0 0, 100% 0, 72% 50%, 100% 100%, 0 100%)`), que aparece no selo de status, no mastro e no marcador do mapa. Bordas tracejadas marcam o que é exemplo ou proposta (rótulo de dado de exemplo, rótulo de território proposto, limite no mastro).

## Components

### Buttons
Botões de placa: retos, contornados, de toque largo.
- **Shape:** cantos de placa (4px), altura mínima de 44px, borda de 2px em tinta.
- **Primary:** fundo tinta, texto branco, Barlow 700 15px, padding horizontal de 16px, ícone de 18px.
- **Hover / Focus:** sobe 1px e escurece levemente; ao pressionar desce 1px. Foco com anel de 3px azul placa a 2px de distância. Desabilitado a 45% de opacidade.
- **Secondary:** fundo papel com texto tinta e a mesma borda; hover vai para chão.
- **Botão da demo:** na placa, tinta com borda branca, Barlow Condensed 700 17px caixa-alta, ícone amarelo; quando a demo roda, inverte para branco com ícone vermelho.

### Chips (selos de status)
- **Style:** bandeira recortada de 10px na cor do texto, seguida do nome do status em 13px 700, sobre o par fundo e texto do status, cantos de 3px.
- **State:** crítico, atenção, estável. A pílula de nota (alta, média, baixa) usa os mesmos pares.

### Cards / Containers (blocos)
- **Corner Style:** 8px.
- **Background:** papel sobre chão.
- **Shadow Strategy:** Sombra (ver Elevation & Depth).
- **Border:** 1px em linha; peças de destaque (cartão da nota, faixa de alerta, chamada do chat) trocam para 2px em tinta.
- **Internal Padding:** 16px (14px em faixas e chamadas).
- **KPIs:** grade de células papel separadas por 1px de linha dentro de uma moldura única de 8px, não cartões soltos.

### Inputs / Fields
- **Style:** select de 44px, borda de 2px em tinta, cantos de 4px, fundo papel, seta em SVG desenhada em tinta, rótulo acima em 12px 700 tinta-2.
- **Focus:** anel global de 3px azul placa.

### Navigation (abas)
- **Celular:** barra inferior fixa em papel com borda superior de 2px em tinta, 4 colunas, ícone de 22px sobre rótulo de 12.5px 600 em tinta-3. Ativa: texto azul placa escuro e régua de 4px azul placa no topo.
- **Desktop (960px ou mais):** faixa horizontal sob a placa, borda inferior de 1px em linha, ícone ao lado do rótulo em 15px, régua ativa embaixo.
- **Novidade:** ponto vermelho de 9px com aro branco.

### Mastro da Nota (assinatura)
Haste de 4px em tinta com base, escala lateral de 0 a 100 em 11px tinta-3, linha tracejada de limite e uma bandeira recortada de 44 por 30px que sobe até a nota em 1s com a curva padrão, colorida pelo status. Ao lado: número display, faixa textual no par de status e lista de fatores; fator pendente fica a 55% de opacidade com o valor coberto por hachura diagonal.

### Bandeira cravada (marcador do mapa)
Cada ponto do mapa é uma bandeira em SVG com sombra mínima; um relato novo entra caindo e cravando (0.7s) e ganha um pulso elíptico vermelho na base.

### Faixa de alerta
Bloco de 2px em tinta sobre crit-fundo, ícone vermelho em quadrado de 40px, título em condensada caixa-alta 19px e ações em botões.

### Barra da demo
Painel tinta flutuante com Sombra Alta, cinco segmentos de progresso que enchem em amarelo, título amarelo em condensada caixa-alta e botões quadrados de 44px translúcidos.

### Conversa simulada
Moldura de celular (2px tinta, 14px) com cabeçalho tinta, fundo pontilhado em retícula de 14px, balões de 10px; mensagem de alerta com borda de 2px tinta sobre amarelo claro.

## Do's and Don'ts

### Do:
- **Do** usar a bandeira recortada como forma de status em selos, mastro e mapa.
- **Do** contornar as peças principais com 2px em tinta (#14191C) e os blocos neutros com 1px em linha.
- **Do** manter alvos de toque com no mínimo 44px.
- **Do** escrever títulos em Barlow Condensed 700 caixa-alta e texto em Barlow 500 com algarismos tabulares.
- **Do** marcar dado de exemplo e simulação com o rótulo tracejado de 3px.
- **Do** usar hachura diagonal para valor ainda não confirmado.
- **Do** respeitar `prefers-reduced-motion`: animações e transições caem para quase zero e o pulso some.

### Don't:
- **Don't** usar vermelho, amarelo ou verde fora de status (exceção: o amarelo da demo guiada).
- **Don't** pôr a bandeira pura como cor de texto sobre fundo claro; use o par *-texto.
- **Don't** montar painel azul-petróleo com cartões de KPI soltos nem pinos genéricos no mapa.
- **Don't** usar sombra dura deslocada; a profundidade vem do contorno e da sombra difusa.
- **Don't** usar Barlow Condensed em texto corrido ou em caixa baixa.
