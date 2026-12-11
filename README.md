# M.A.R.E · Protótipo v2

Protótipo da M.A.R.E (Monitoramento de Alertas e Registros de Erosões), da equipe L'acqua by LAMIT, para o Demoday do Salvador LAB 2026.

Ele conta a solução inteira numa demo guiada de cerca de 40 segundos: o relato do pescador no WhatsApp, a nota de confiança, o ponto no mapa real, o alerta para o gestor público e o indicador da empresa que paga.

> **A interface se apresenta como produto final, mas é uma versão de apresentação.** O agente de WhatsApp ainda não está em produção e nenhum relato é real. As telas não levam rótulos de exemplo: o que é real, encenado, de exemplo ou proposta está na folha **Sobre esta versão** (ícone (i) no topo) e na tabela [O que é real e o que é simulado](#o-que-é-real-e-o-que-é-simulado).

## Telas

| Tela | Para quem | O que mostra |
|---|---|---|
| Pescador | quem relata | Conversa encenada pelo WhatsApp: áudio, foto, localização, confirmação, nota de 0 a 100 com os cinco fatores e alerta do trecho |
| Mapa | público | Mapa Leaflet com tiles do OpenStreetMap, pontos fixos nas coordenadas reais, trechos monitorados, camada "Próximos territórios" |
| Gestor | prefeituras, Estado e Defesa Civil | Alerta do trecho crítico, indicadores, filtros, recuo acumulado, recortes de satélite do ponto fixo maré a maré, histórico de relatos, relatório imprimível, avisos à comunidade |
| Empresa | quem paga | Índice do território contratado, trecho de 5,5 km, relatório auditável (PDF e CSV), Rede Segura, próximos territórios |

O protótipo v1 do Arthur continua intacto em `/ilustrado/` (o arquivo `public/ilustrado/index.html` é o `index.html` original da branch `main`).

## Como rodar

Precisa do Node 20 ou mais novo.

```bash
npm install
npm run dev       # http://localhost:5173, também acessível pelo celular na mesma rede
npm run build     # gera dist/
npm run preview   # serve dist/ como em produção (com service worker)
```

Atalhos de URL: `/#pescador`, `/#mapa`, `/#gestor`, `/#empresa`. Para abrir já rodando a demo, use `/?demo`.

## Como publicar (Vercel do Arthur)

O projeto já tem `vercel.json` (Vite, saída em `dist/`).

1. Envie a branch: `git push origin v2-demo`. Com o repositório ligado à Vercel, sai uma URL de preview da branch.
2. Para virar a URL principal, faça merge da `v2-demo` na `main` ou promova o deploy no painel da Vercel.
3. Ou, pela linha de comando, na pasta do projeto: `vercel` (preview) e `vercel --prod` (produção).
4. Gere o QR code da URL **de produção**, não da URL de preview, que muda a cada deploy. Teste o QR em pelo menos dois celulares diferentes.

## Funcionamento sem internet

- O service worker (vite-plugin-pwa) guarda o app inteiro: JS, CSS, fontes e dados. Depois da primeira visita, o app abre mesmo sem rede.
- Os tiles do OpenStreetMap que o celular já viu ficam em cache por 14 dias. Abra o mapa e passe pelo Trecho Pituba antes do pitch.
- Se os tiles não carregarem, o mapa mostra sozinho a **costa de reserva**: mar, linha de costa e rodovias extraídos do OSM e empacotados no app (`src/data/costa-osm.geojson`, cerca de 13 KB). O botão "Mapa de reserva" liga isso na mão.
- Último recurso: o mapa ilustrado do v1 em `/ilustrado/`.

## Esquema de dados

Todos os arquivos estão em `src/data/` e entram por `src/data/index.js`. Esse é o único arquivo a trocar quando houver backend: basta substituir os `import` por chamadas à API que devolvam o mesmo formato. Cada arquivo traz um campo `_exemplo` explicando o que é real e o que é exemplo.

### `pontos.json`
```jsonc
{
  "limiares_m": { "critico": 4, "atencao": 2 },   // recuo acumulado que muda o status
  "pontos": [{
    "id": 1,
    "nome": "Rampa do rancho",
    "praia": "Pituba",
    "trecho": "T1",              // id em territorios.json, ou null
    "lat": -14.7640, "lon": -39.0581,   // na beira da costa real (OSM)
    "recuo": [0, 0.8, 1.9, 3.4, 5.6, 6.9]  // metros acumulados, um valor por maré grande de mares.json
  }]
}
```

### `relatos.json`
```jsonc
{ "relatos": [{
  "id": "R-1A2B3C4D",          // identificador do registro (trilha de auditoria)
  "ponto": 1, "mare": "m3",     // ids em pontos.json e mares.json
  "data": "2026-09-11", "hora": "05:20",
  "texto": "A maré passou por baixo da rampa...",
  "gravidade": 0,               // 0 leve, 1 moderada, 2 grave
  "midia": ["audio", "foto", "localizacao"],
  "distancia_m": 40, "mare_altura_m": 2.5, "onda_m": 1.7, "vizinhos": 2,
  "fatores": { "localizacao": 20, "mare": 25, "onda": 14, "vizinhos": 14, "historico": 15 },
  "nota": 88                    // soma dos fatores, de 0 a 100
}] }
```
Nenhum relato guarda o nome de quem relatou.

### `mares.json`
`mares_grandes` (id, data, preamar, altura_m), `proxima` (a próxima maré grande) e `curva_demo`. As datas seguem as luas nova e cheia de 2026. Alturas e horários são exemplos: na versão real vêm da tábua de marés da Marinha.

### `territorios.json`
`preco_mensal_por_trecho` (7.500), `territorios[]` (id, nome, descricao, extensao_km, status `contratado` ou `disponivel`, `contrato` com cliente, início, mensal e `rede_segura_percentual`, e `linha` com as coordenadas da costa) (três trechos de 5 km na orla de Salvador: Pituba contratado, Rio Vermelho e Barra disponíveis), `medicoes_tecnicas` (a medição de 4 praias da Barra pela Defesa Civil desde out/2026, mostrada como ação dela, sem parceria) e `proximos` (Ilhéus, 2ª etapa, e o resto da costa baiana, 3ª etapa, marcados como proposta, sem dados).

### `rede-segura.json`
`colonia` (única fonte do nome da colônia no app; "Colônia de Pescadores de Salvador" é provisório até a confirmação), `regra`, `repasses[]` (data, territorio, motivo, valor, status) e `repasse_demo` (o repasse proposto que aparece depois do relato da demo).

### `avisos.json`
Avisos enviados à comunidade (data, texto).

### `demo.json`
Roteiro do relato do Seu Jorge: transcrição, confirmação, vizinhos que confirmam, novo recuo e texto do alerta.

### `costa-osm.geojson`
Mar (polígono) e linha de costa da orla atlântica de Salvador, da Barra a Itapuã. © OpenStreetMap contributors, licença ODbL, extraído em 11/12/2026.

## Regras do modelo (`src/lib/modelo.js`)

**Nota de confiança, de 0 a 100:**

| Fator | Máximo | Regra |
|---|---|---|
| Localização | 20 | até 300 m do ponto fixo: 20; até 1 km: 12; mais longe: 4 |
| Maré no horário | 25 | maré de 2,2 m ou mais: 25; de 1,8 a 2,2 m: 15; abaixo: 5 |
| Altura de onda | 20 | 1,8 m ou mais: 20; de 1,3 a 1,8 m: 14; abaixo: 6 |
| Vizinhos que confirmaram | 20 | 7 por confirmação, até 20 |
| Histórico do ponto | 15 | coerente com o recuo já registrado: 15; sem histórico: 8; contradiz: 3 |

Faixas: 75 ou mais, confiança alta (entra no indicador); de 50 a 74, média; abaixo de 50, em revisão.

**Status do ponto:** crítico com 4 m ou mais de recuo acumulado, atenção de 2 a 4 m, estável abaixo de 2 m.

**Índice de estabilidade do território:** 100 menos 10 pontos por metro médio de recuo nos pontos fixos do trecho.

## Roteiro da demo (cerca de 40 segundos)

A banca abre pelo QR code e toca em **Apresentar**, no topo, ou no chip **Relato desta madrugada**, dentro da conversa. Com `?demo` no fim da URL a demo começa sozinha. Não é preciso digitar nada. Uma legenda no rodapé explica cada passo, com botões para pausar e encerrar.

| Tempo | Passo | O que aparece |
|---|---|---|
| 0 a 11 s | 1. Relato | Seu Jorge (personagem) manda áudio, foto e localização. O agente transcreve e pergunta se entendeu certo. Ele confirma. |
| 11 a 22 s | 2. Nota de confiança | O cartão da nota surge e a bandeira sobe no mastro fator por fator: localização, maré, onda, histórico e dois vizinhos confirmando. Chega a 88/100. O agente registra o relato e manda o alerta do trecho. |
| 22 a 28 s | 3. Mapa público | O mapa voa até a Pituba e a bandeira nova é cravada no calçadão, sem o nome do relator. |
| 28 a 34 s | 4. Gestor | Faixa de alerta: Trecho Pituba crítico, recuo de 7,8 m, aviso enviado a 23 pessoas. |
| 34 a 40 s | 5. Empresa | O índice do território (placa azul) desce de 69 para 67 e a tela rola até a Rede Segura: o repasse de R$ 900 proposto à colônia entra em destaque. |

No fim aparece "Do relato ao repasse" com **Repetir** e **Explorar**. Tocar numa aba durante a demo encerra a demo.

**Fala sugerida para o pitch (30 s):** "O Seu Jorge vê a maré passar do calçadão da Pituba e manda um áudio. O agente confirma o que entendeu, cruza com a maré da Marinha, as ondas do Copernicus e os vizinhos, e dá nota 88. O ponto entra no mapa sem o nome dele. A prefeitura recebe o alerta antes da próxima maré grande, e a empresa que paga pelo trecho vê o indicador mudar, com parte do valor voltando para a colônia. Escaneiem o QR e vejam no celular de vocês."

## O que é real e o que é simulado

| Real | Simulado ou de exemplo |
|---|---|
| Coordenadas da orla de Salvador, da Barra a Itapuã (linha de costa do OpenStreetMap, verificadas em 11/12/2026) | A conversa do WhatsApp e o próprio agente |
| Linha de costa, rodovias e traçado dos trechos (OSM) | Seu Jorge e todos os relatos |
| Mapa base (tiles do OpenStreetMap) | Recuos, notas, alturas de maré e de onda |
| Datas das luas nova e cheia de 2026 | Contrato, cliente, mensalidade em uso e repasses da Rede Segura |
| Regras da nota e do índice (são a proposta da equipe) | Avisos enviados e números de pessoas |
| Foto do relato: Praia da Pituba (Tiago Celestino, CC BY 2.0, via Wikimedia Commons) | A foto não é do Seu Jorge nem do dia do relato |
| O calçadão da Pituba afundou em 2018, 2020 e 2024 (jornal A Tarde) | O nome da colônia parceira: "Colônia de Pescadores de Salvador" é provisório |
| A Defesa Civil mede 4 praias da Barra desde out/2026 (ação dela, sem parceria com a M.A.R.E) | |
| Imagens de satélite (Esri, Maxar, Earthstar Geographics) nos recortes do gestor e da empresa | A linha da maré desenhada sobre o satélite segue os recuos de exemplo |
| | Ilhéus e o resto da costa baiana: apenas proposta, sem relatos e sem parceria |

## Riscos para 15/12 e plano B

| Risco | Plano B |
|---|---|
| Internet do auditório cai ou o 4G da banca está fraco | O app fica em cache depois da primeira visita. A costa de reserva aparece sozinha quando os tiles falham. A equipe deixa os próprios celulares com o app já aberto e o mapa visitado. |
| QR code aponta para a URL errada ou para um preview que expirou | Usar só a URL de produção. Imprimir a URL curta embaixo do QR. Testar o QR impresso e projetado no dia 14. |
| A Vercel fica fora do ar ou o deploy quebra | Ter um segundo deploy (GitHub Pages ou outro projeto na Vercel) com o mesmo build e, no último slide, um link reserva. Gravar um vídeo de 40 s da demo para rodar no telão. |
| Celular antigo ou navegador incomum da banca | Build em ES2019, sem framework, cerca de 70 KB de JS comprimido. Testado em 375 px e no desktop. Se travar, o vídeo de reserva cobre. |
| A banca toca numa aba no meio da demo | A demo encerra sem erro e as telas continuam navegáveis. O botão "Apresentar" recomeça do zero. |
| Pergunta "isso já funciona?" | Resposta honesta, a mesma da folha "Sobre esta versão": o fluxo é encenado, as coordenadas e o mapa são reais, e o próximo passo é o piloto com a colônia de pescadores de Salvador. |
| Bloqueio de tiles do OSM por excesso de uso | O tráfego da banca é pequeno e fica em cache. Se acontecer, a costa de reserva assume. |

## Estrutura

```
index.html            casca do app (placa, abas, barra da demo)
src/main.js           navegação entre telas
src/demo.js           roteiro do modo demo
src/lib/store.js      modelo de dados único (as telas escutam mudanças)
src/lib/modelo.js     regras: status, nota, índice, formatação
src/lib/graficos.js   gráficos em SVG
src/lib/relatorio.js  relatórios imprimíveis e CSV
src/screens/*.js      as quatro telas
src/data/             dados de exemplo e costa do OSM
public/fonts/         Barlow e Barlow Condensed (servidas pelo próprio app)
public/ilustrado/     protótipo v1 do Arthur, intacto
```

## Próximos passos para produção

1. Agente no WhatsApp (API oficial do WhatsApp Business) gravando relatos num banco (por exemplo Postgres ou Supabase), no mesmo formato de `relatos.json`.
2. Integrar a tábua de marés da Marinha e o Copernicus Marine para preencher `mare_altura_m` e `onda_m` de verdade.
3. Trocar `src/data/index.js` por chamadas à API. As telas não mudam.
4. Autenticação separada para o painel do gestor e o da empresa.
