# Product


## Platform

web

## Stack

Vite com JavaScript puro (módulos ES), Leaflet com tiles do OpenStreetMap, publicação na Vercel do Arthur. Escolha da equipe em 09/12/2026 entre HTML puro, Vite com JS, Vite com React/Svelte e Next.js. Sem framework de UI; um store com eventos liga as telas. Dados de exemplo em `data/*.json`.

## Users

- **Banca do Demoday Salvador LAB 2026 (15/12/2026):** abre o protótipo no próprio celular pelo QR code no fim do deck, sozinha, sem ajuda da equipe, e precisa entender a solução inteira em cerca de 30 a 45 segundos. É o público que decide agora.
- **Pescadores e marisqueiras** (piloto: colônia de pescadores da orla de Salvador, nome a confirmar): relatam pelo WhatsApp com áudio, foto e localização. Quem vê a erosão primeiro.
- **Gestores públicos:** prefeituras, Estado e Defesa Civil. Usam os dados para decidir onde não construir, onde agir primeiro e quando alertar antes da maré grande.
- **Empresas com condicionantes ambientais:** quem paga. Assinam por território monitorado e precisam de um indicador contínuo e auditável para licenciamento e ESG.

## Product Purpose

M.A.R.E (Monitoramento de Alertas e Registros de Erosões) transforma o que pescadores e marisqueiras veem na beira do mar em registro contínuo de erosão costeira. Um agente de IA no WhatsApp recebe o relato, confirma, valida com maré, ondas e vizinhos, dá uma nota de confiança de 0 a 100, registra no mapa sem expor quem relatou e devolve o alerta do trecho. O protótipo v2 existe para provar a história completa e o modelo de negócio numa demo guiada, abrindo no celular da banca.

## Positioning

O saber de quem está na beira todo dia vira dado validado e auditável. Não é sensor nem satélite: é a comunidade como rede de observação, com validação cruzada (tábua de marés da Marinha, ondas do Copernicus Marine, relatos vizinhos, histórico do ponto) e retorno para ela (alerta do próprio trecho e Rede Segura).

## Operating Context

- Fluxo em 5 passos: Relato, Confirmação, Validação, Registro, Alerta.
- Piloto: orla atlântica de Salvador (Barra a Itapuã), com o Trecho Pituba como território da demo. O piloto passou a ser em Salvador depois da mentoria (11/12/2026).
- Receita: assinatura por território monitorado, R$ 7.500/mês por trecho de 5 km.
- Rede Segura: parte do valor volta às colônias como apoio quando o mar leva rancho, rampa ou barraca. A M.A.R.E só faz a ponte.
- Demo: celular da banca, 4G de evento, sem ninguém da equipe ao lado.

## Capabilities and Constraints

- O agente de WhatsApp **não** está em produção. A interface não diz o contrário em lugar nenhum.
- A interface se apresenta como produto final, sem rótulos de "exemplo", "simulação" ou "protótipo" nas telas (decisão da equipe em 09/12/2026). O que é real, encenado, de exemplo ou proposta fica dito num só lugar: a folha "Sobre esta versão" (ícone (i) no topo), no README e na fala do pitch.
- "Apresentar" é só um atalho para conduzir a demo; não é a identidade do produto.
- Nunca afirmar que a comunidade já foi ouvida nem que há parceria com órgão ou empresa.
- Nota de confiança sempre de 0 a 100. Usar "prefeituras e Estado" (e Defesa Civil), não só "SEMA".
- Textos em português, sem travessões.
- Mobile first: 375 px é o alvo principal; desktop deve funcionar.
- Deve funcionar com a internet do evento falhando (tiles em cache, mapa de reserva).
- Coordenadas reais verificadas no OpenStreetMap em 11/12/2026.
- Ilhéus e o resto da costa baiana só como próximos territórios, sem relatos e sem sugerir parceria. A medição da Defesa Civil na Barra aparece como ação dela, sem sugerir parceria.

## Brand Commitments

- Nome: M.A.R.E (Monitoramento de Alertas e Registros de Erosões). Equipe L'acqua by LAMIT.
- 2º lugar no Ocean Hackathon® Salvador 2026; finalista do Salvador LAB 2026 (10 entre 74).
- O usuário pediu identidade visual nova para o v2 (não herdar a do protótipo do Arthur).

## Evidence on Hand

- Protótipo v1 do Arthur (`index.html` na branch `main`): mapa ilustrado em SVG, painel do gestor, textos de relatos de exemplo.
- Coordenadas OSM da orla (praias): Farol da Barra (-13.010, -38.533), Ondina (-13.011, -38.510), Rio Vermelho (-13.010, -38.490), Amaralina (-13.015, -38.475), Pituba (-13.011, -38.464 a Jardim de Alah -12.998, -38.443), Boca do Rio (-12.982, -38.428), Itapuã (-12.954, -38.363).
- Caso real: o calçadão da Pituba afundou em 2018, 2020 e 2024 (A Tarde).
- Não existem: relatos reais, clientes, contratos, depoimentos, métricas de uso. Nada disso pode ser inventado como real.

## Product Principles

1. A demo se explica sozinha: quem abre pelo QR entende sem narrador.
2. Prova, não promessa: cada passo do fluxo aparece funcionando, de ponta a ponta, como no produto final.
3. Um dado, quatro olhares: o mesmo relato atravessa pescador, mapa, gestor e empresa.
4. Quem relata é protegido: nenhum nome de relator aparece fora da conversa dele.
5. Honestidade sobre o estágio: nunca afirmar que o agente está em produção nem que a comunidade já foi ouvida; a folha "Sobre esta versão" separa real, encenado, exemplo e proposta.

## Accessibility & Inclusion

Celulares variados da banca, sol ou luz de auditório; contraste AA, alvos de toque de 44 px, respeito a movimento reduzido.
