# M.A.R.E

**Monitoramento de Alertas e Registros de Erosões**, da equipe L'acqua by LAMIT.

| | Endereço |
|---|---|
| Aplicação online | https://mare-app-drab.vercel.app |
| API publicada | https://mare-api-01q6.onrender.com (saúde em `/saude`) |
| URL reserva, sem API | https://mare-reserva.vercel.app |

> **A interface se apresenta como produto final, mas é uma versão de apresentação.** O agente de WhatsApp ainda não está em produção e nenhum relato é real. As telas não levam rótulos de exemplo: o que é real, encenado, de exemplo ou proposta está na folha **Sobre esta versão** (ícone (i) no topo) e na tabela [O que é real e o que é simulado](#o-que-é-real-e-o-que-é-simulado).

**Conteúdo:** [Descrição do projeto](#descrição-do-projeto) · [Documentação funcional](#documentação-funcional) · [Tecnologias utilizadas](#tecnologias-utilizadas) · [Instruções de execução](#instruções-de-execução) · [Endpoints da API](#endpoints-da-api) · [Testar a API no Postman](#testar-a-api-no-postman) · [Ambientes](#ambientes) · [Como publicar](#como-publicar) · [Estrutura](#estrutura)

## Descrição do projeto

A M.A.R.E é um sistema web de monitoramento participativo da erosão costeira. Pescadores e marisqueiras relatam o que veem na praia; o sistema dá a cada relato uma nota de confiança, cruzando o relato com a maré, a onda, os vizinhos e o histórico do ponto, e transforma o resultado em ponto no mapa público, em alerta para o gestor público e em indicador para a empresa que financia o monitoramento do trecho.

O repositório tem duas partes:

- **Front** (raiz do repositório): aplicativo web em Vite e JavaScript puro, mobile first, instalável e com cache para uso com sinal fraco.
- **API** (`api/`): API REST em C# e ASP.NET Core (.NET 10) com PostgreSQL, login com sessão em cookie para o gestor e a empresa, e regras de visibilidade por organização aplicadas no banco.

## Documentação funcional

### Objetivo do sistema

Quem vive na costa vê a erosão avançar a cada maré grande, mas esse saber não chega a quem decide onde conter a erosão ou onde não construir. O objetivo da M.A.R.E é fazer essa ponte: receber o relato de quem está na praia, medir o quanto ele é confiável, registrar o ponto sem expor quem relatou e avisar, a tempo, o poder público e a empresa responsável pelo trecho.

### Perfis de usuário

| Perfil | Precisa de conta? | O que pode fazer |
|---|---|---|
| Pescador | não | Relata pelo WhatsApp (nesta versão, conversa encenada) e recebe de volta o alerta do trecho |
| Público | não | Vê o mapa, os pontos monitorados e os relatos, sem nomes, contratos ou valores |
| Gestor público | sim (`gestor`) | Vê todos os territórios, alertas, recuos e relatos; publica avisos à comunidade; imprime relatório |
| Empresa | sim (`empresa`) | Vê só o território que contratou: índice de estabilidade, relatório auditável e repasses da Rede Segura |

### Funcionalidades principais

| Tela | Para quem | O que mostra |
|---|---|---|
| Pescador | quem relata | Conversa encenada pelo WhatsApp: áudio, foto, localização, confirmação, nota de 0 a 100 com os cinco fatores e alerta do trecho |
| Mapa | público | Mapa Leaflet com tiles do OpenStreetMap, pontos fixos nas coordenadas reais, trechos monitorados, camada "Próximos territórios" |
| Gestor | prefeituras, Estado e Defesa Civil | Alerta do trecho crítico, indicadores, filtros, recuo acumulado, recortes de satélite do ponto fixo maré a maré, histórico de relatos, relatório imprimível, avisos à comunidade |
| Empresa | quem paga | Índice do território contratado, trecho de 5,5 km, relatório auditável (PDF e CSV), Rede Segura, próximos territórios |
| Entrar | gestor e empresa | Login por e-mail e senha, sessão de 8 horas renovada com o uso, botão de sair |

Além das telas: o botão **Simular relato** encena o fluxo completo do relato e mostra o efeito dele no mapa, no painel do gestor e no índice da empresa (ver [Simulação do relato](#simulação-do-relato)).

### Regras de negócio

1. **Nota de confiança.** Cada relato recebe uma nota de 0 a 100, soma de cinco fatores: localização (até 20), maré no horário (até 25), altura de onda (até 20), vizinhos que confirmaram (até 20) e histórico do ponto (até 15). Com 75 ou mais, a confiança é alta e o relato entra no indicador; de 50 a 74, média; abaixo de 50, o relato fica em revisão.
2. **Status do ponto fixo.** Pelo recuo acumulado da linha da maré: crítico com 4 m ou mais, atenção de 2 a 4 m, estável abaixo de 2 m. O trecho com ponto crítico gera alerta para o gestor.
3. **Índice de estabilidade do território.** 100 menos 10 pontos por metro médio de recuo nos pontos fixos do trecho. É o indicador que a empresa acompanha.
4. **Anonimato.** Nenhum relato guarda o nome de quem relatou, nem no banco nem nas respostas da API.
5. **Visibilidade.** O público não vê contratos, clientes nem repasses. O gestor vê todos os territórios. A empresa vê só o território que contratou; pedir o território de outra empresa responde 404, como se ele não existisse. A regra fica num filtro global do EF Core, num só lugar.
6. **Avisos.** Só o gestor publica avisos à comunidade, com até 500 caracteres.
7. **Rede Segura.** Uma parte da mensalidade do território (`rede_segura_percentual` do contrato) forma um fundo repassado à colônia de pescadores quando o mar leva rancho, rampa ou barraca. Só a empresa que paga vê os repasses.
8. **Acesso.** O login aceita 20 tentativas por minuto por pessoa e a mensagem de erro não diz se o e-mail existe. A sessão dura 8 horas e se renova com o uso.

As tabelas completas das regras ficam em [Regras do modelo](#regras-do-modelo-srclibmodelojs); o código está em `src/lib/modelo.js` (front) e em `api/src/Mare.Dominio` (API, com testes).

O protótipo v1 do Arthur continua intacto em `/ilustrado/` (o arquivo `public/ilustrado/index.html` é o `index.html` original da branch `main`).

## Tecnologias utilizadas

| Camada | Tecnologias |
|---|---|
| Front | Vite 8, JavaScript (saída em ES2019) sem framework, Leaflet 1.9, vite-plugin-pwa (service worker e instalação), fontes Barlow servidas pelo próprio app |
| API | C# e ASP.NET Core 10 (Minimal APIs), ASP.NET Core Identity (senhas com hash), sessão em cookie, antiforgery, rate limiting, ProblemDetails |
| Dados | PostgreSQL 17, Entity Framework Core 10 com Npgsql, migrations, nomes em snake_case (EFCore.NamingConventions) |
| Testes | xUnit e Testcontainers (sobe um PostgreSQL real em Docker para os testes da API) |
| Infraestrutura | Docker e Docker Compose, GitHub Actions (CI), Supabase (PostgreSQL gerenciado), Render (API em contêiner), Vercel (front e encaminhamento de `/api`) |
| Mapa | OpenStreetMap (tiles e linha de costa, licença ODbL) e imagens de satélite da Esri |

## Instruções de execução

Precisa do Node 22, do .NET 10 SDK e do Docker.

**1. Banco (PostgreSQL 17 no Docker, porta 5433).** Copie `.env.exemplo` para `.env`, troque a senha e suba:

```bash
docker compose up -d          # container mare-postgres
```

**2. API (https://localhost:7280).** Os segredos ficam nos user secrets, nunca no repositório:

```bash
cd api
dotnet user-secrets set "ConnectionStrings:Mare" "Host=localhost;Port=5433;Database=mare;Username=mare;Password=<a senha do .env>" --project src/Mare.Api
dotnet user-secrets set "Banco:SenhaDemonstracao" "<senha das contas, 8 ou mais caracteres>" --project src/Mare.Api
dotnet run --project src/Mare.Api --launch-profile https
```

Na primeira subida, a API aplica as migrations, carrega os dados de exemplo de `src/data/` e cria as contas `gestor@mare.example`, `empresa@mare.example` e `outra.empresa@mare.example` com a senha de `Banco:SenhaDemonstracao`. As contas só são criadas quando não existem: para trocar a senha, apague as contas e suba a API de novo.

**3. Front (http://localhost:5173).** O Vite encaminha `/api` para a API local (`MARE_API_URL` muda o endereço):

```bash
npm install
npm run dev
```

**Plano B, sem API e sem internet:** `npm run dev:simulada` ou `npm run build:simulada` usam os JSON empacotados, com as abas Gestor e Empresa abertas.

**Testes:**

```bash
cd api && dotnet test         # domínio e API; os testes da API sobem um Postgres com Testcontainers
npm run build                 # o build do front também é verificado no CI
```

Atalhos de URL: `/#pescador`, `/#mapa`, `/#gestor`, `/#empresa`. A abertura animada aparece uma vez por sessão do navegador; para ver de novo, abra o site numa aba nova (ou rode `sessionStorage.clear()` no console e recarregue).

## Endpoints da API

Endereço base: `https://localhost:7280` na máquina local; online, `https://mare-app-drab.vercel.app` (a Vercel encaminha `/api/*` para a Render, no mesmo domínio do front) ou direto `https://mare-api-01q6.onrender.com`. O JSON usa snake_case, no formato de [Esquema de dados](#esquema-de-dados).

| Método | Rota | Quem acessa | O que faz | Respostas |
|---|---|---|---|---|
| GET | `/saude` | todos | Verificação de saúde para a hospedagem (fora de `/api`) | 200 `{ "status": "ok" }` |
| GET | `/api/publico` | todos | Pontos, relatos, marés e territórios, sem contratos nem repasses | 200 |
| GET | `/api/antiforgery` | todos | Entrega o cookie `XSRF-TOKEN`, que volta no cabeçalho `X-XSRF-TOKEN` em todo POST e DELETE | 204 |
| POST | `/api/sessao` | todos | Login. Corpo: `{ "email": "...", "senha": "..." }`. Abre a sessão no cookie `mare.sessao` e devolve nome, e-mail, papel e organização | 200, 401, 422, 429 |
| GET | `/api/sessao` | com sessão | Dados da sessão aberta | 200, 401 |
| DELETE | `/api/sessao` | com sessão | Logout | 204, 401 |
| GET | `/api/gestor` | gestor | Painel do gestor: pontos, relatos, avisos e todos os territórios com contrato | 200, 401, 403 |
| POST | `/api/gestor/avisos` | gestor | Publica um aviso à comunidade. Corpo: `{ "texto": "..." }`, até 500 caracteres | 201, 401, 403, 422 |
| GET | `/api/empresa` | empresa | Painel da empresa: só o território contratado e os repasses da Rede Segura | 200, 401, 403 |
| GET | `/api/empresa/territorios/{id}` | empresa | Um território da empresa com os repasses. De outra empresa ou sem contrato: 404 | 200, 401, 403, 404 |

Também existe `POST /api/sessao/demonstracao` (entrada sem senha), que só funciona em Development; online responde 404.

**Regras comuns:**

- Toda rota exige sessão, a menos que esteja marcada acima como "todos".
- POST e DELETE sem o cabeçalho `X-XSRF-TOKEN` válido respondem 400, inclusive o login.
- Os erros seguem o padrão ProblemDetails (RFC 9457) com o campo `mensagem` em português, por exemplo `{ "status": 401, "mensagem": "E-mail ou senha incorretos. Confira os dados e tente de novo." }`.
- Endereço que não existe responde 404 para todos, com ou sem sessão.

## Testar a API no Postman

A coleção [`docs/postman/mare.postman_collection.json`](docs/postman/mare.postman_collection.json) percorre todas as rotas na ordem certa e confere o status de cada resposta.

1. No Postman: **Import** e escolha o arquivo.
2. Na aba **Variables** da coleção, preencha `senha` só na coluna **Current value**, que não é exportada nem sincronizada. A senha nunca vai para o repositório. `baseUrl` já aponta para a produção; para testar na máquina local, troque por `https://localhost:7280` e desligue **SSL certificate verification** nas configurações do Postman (o certificado local é de desenvolvimento).
3. **Run collection**. O antiforgery é automático: a coleção guarda o cookie `XSRF-TOKEN` depois de cada resposta e o devolve no cabeçalho `X-XSRF-TOKEN` dos POST e DELETE.

A pasta **Altera dados** publica um aviso de teste no banco. Ela fica desmarcada no Runner quando o teste é feito na produção antes de uma apresentação.

## Ambientes

| Ambiente | Onde roda | `ASPNETCORE_ENVIRONMENT` | Banco | Para quê |
|---|---|---|---|---|
| Desenvolvimento | máquina local (`dotnet run` e `npm run dev`) | `Development` | PostgreSQL 17 no Docker, porta 5433 | Programar e testar; a entrada sem senha da demonstração fica ligada |
| Integração contínua | GitHub Actions, a cada push e pull request | `Development` nos testes | PostgreSQL descartável do Testcontainers | Rodar os testes do domínio e da API, os dois builds do front e o build da imagem Docker |
| Homologação | previews da Vercel (um endereço por branch ou pull request) | (o front usa a API publicada) | o de produção | Conferir o front antes de ir para o `main` |
| Produção | Vercel (front), Render (API em Docker) e Supabase (banco) | `Demonstracao` | PostgreSQL do Supabase, pooler em modo sessão com SSL | O sistema online; seed dos dados de exemplo e sem entrada sem senha |

Não há banco separado de homologação: os previews leem a mesma API da produção, que só tem dados de exemplo. Os segredos (string de conexão e senha das contas) ficam nos user secrets na máquina local e nas variáveis de ambiente da Render, nunca no repositório.

**Monitoramento.** A Render chama `/saude` para saber se a API está no ar e reinicia o contêiner quando ela para de responder. Os logs da API (sem senhas nem cookies) ficam no painel da Render; os do front e do encaminhamento de `/api`, no painel da Vercel; o uso e a saúde do banco, no painel do Supabase. A Render e a Vercel publicam a cada push no `main` sem esperar o CI, por isso os testes rodam antes do push. Na Vercel, um build quebrado não substitui o que está no ar.

## Como publicar

Banco no Supabase, API na Render (Docker) e front na Vercel. A Vercel encaminha `/api/*` para a Render (`vercel.json`), então o navegador fala com um só domínio: sem CORS, e o cookie da sessão continua `SameSite=Strict`.

**Supabase.** Crie o projeto e copie a string de conexão do **pooler em modo sessão (porta 5432)**; não use a porta 6543 (modo transação), que quebra as migrations. Acrescente `SSL Mode=Require`. As tabelas têm RLS ligado sem políticas, então a API pública do Supabase não lê nada delas.

**Render.** Pelo Blueprint (`render.yaml`): New, Blueprint, escolha este repositório. O arquivo já define o serviço `mare-api` (Docker, `api/Dockerfile`, contexto na raiz, health check em `/saude`, região Virginia, a mais perto do Supabase de São Paulo) e os valores fixos. Só duas variáveis são digitadas no painel: `ConnectionStrings__Mare` e `Banco__SenhaDemonstracao`. Todas as variáveis:

| Variável | Valor |
|---|---|
| `ConnectionStrings__Mare` | string do pooler do Supabase, porta 5432, com `SSL Mode=Require` |
| `Banco__SeedDemonstracao` | `true` (carrega os dados de exemplo uma vez e cria as contas) |
| `Banco__SenhaDemonstracao` | senha das contas, 8 ou mais caracteres |
| `Proxy__Saltos` | `4` (cliente, saída da Vercel, Cloudflare e balanceador da Render) |
| `Proxy__CabecalhoBorda` | `CF-Connecting-IP` (segundo limite do login, pelo IP que chegou à borda) |
| `Login__TentativasPorMinuto` | `20` (na apresentação a mesma pessoa troca de conta várias vezes) |
| `PORT` | `8080` |

A imagem roda com `ASPNETCORE_ENVIRONMENT=Demonstracao`. A entrada automática da demonstração fica desligada. No plano gratuito a API dorme depois de 15 minutos sem uso e leva cerca de 1 minuto para acordar. Enquanto isso, o front avisa "Ligando o servidor" e tenta de novo por até 100 segundos. Mesmo assim, abra o site alguns minutos antes de apresentar.

**Vercel.** Importe o repositório; o `vercel.json` já define o build e o rewrite. Produção: `https://mare-app-drab.vercel.app`. A API publicada fica em `https://mare-api-01q6.onrender.com`; se o serviço for recriado com outro endereço, troque no `vercel.json`. Gere o QR code da URL de produção, não da URL de preview.

**URL reserva (plano B).** Um segundo projeto na Vercel com o mesmo repositório e `Build Command` = `npm run build:simulada` publica o app sem depender da API: `https://mare-reserva.vercel.app`. Deixe esse link no último slide. Os dois projetos publicam de novo a cada push no `main`.

## Funcionamento sem internet

- O service worker (vite-plugin-pwa) guarda a casca do app: HTML, JS, CSS, fontes e a costa de reserva. Os dados e a sessão vêm sempre da API e nunca ficam em cache. Sem rede na abertura, o app mostra "Não foi possível carregar os dados" com o botão **Tentar de novo**; com o app já aberto, as telas continuam com os dados que já chegaram.
- Para apresentar sem internet nenhuma, use a URL reserva (`npm run build:simulada`): ela traz os dados de exemplo dentro do próprio app e, depois da primeira visita, abre sem rede.
- Os tiles do OpenStreetMap que o celular já viu ficam em cache por 14 dias. Abra o mapa e passe pelo Trecho Pituba antes do pitch.
- O botão **Satélite** troca as ruas pelas imagens de satélite da Esri (com os nomes dos lugares por cima). Essas imagens também ficam em cache por 30 dias depois de vistas.
- Se os tiles não carregarem, o mapa mostra sozinho a **costa de reserva**: mar, linha de costa e rodovias extraídos do OSM e empacotados no app (`src/data/costa-osm.geojson`, cerca de 13 KB).
- Último recurso: o mapa ilustrado do v1 em `/ilustrado/`.

## Esquema de dados

Os dados chegam pela API em snake_case, no mesmo formato dos JSON de `src/data/`. Os JSON são a fonte do seed do banco (a API os embute) e do plano B. `GET /api/publico` devolve `{ pontos, relatos, mares, territorios }` sem contratos nem repasses; `GET /api/gestor` e `GET /api/empresa` devolvem o resto, cada um só para o seu papel, e a empresa só vê o próprio território. Cada arquivo traz um campo `_exemplo` explicando o que é real e o que é exemplo.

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
`preco_mensal_por_trecho` (7.500), `extensao_padrao_km`, `territorios[]` (id, nome, descricao, extensao_km, status `contratado` ou `disponivel`, `contrato` com cliente, início, mensal e `rede_segura_percentual`, e `linha` com as coordenadas da costa) (três trechos de 5 km na orla de Salvador: Pituba contratado, Rio Vermelho e Barra disponíveis).

### `rede-segura.json`
`repasses[]` (data, territorio, motivo, valor, status). Só a empresa recebe, pela API.

### `conteudo.json`
Conteúdo editorial, igual para todos e sem dado monitorado; fica no front, fora da API: `proximos` (Ilhéus, 2ª etapa, e o resto da costa baiana, 3ª etapa, marcados como proposta, sem dados), `medicoes_tecnicas` (a medição de 4 praias da Barra pela Defesa Civil desde out/2026, mostrada como ação dela, sem parceria) e `rede_segura` (`colonia`, a única fonte do nome da colônia no app, provisório até a confirmação; `regra`; `inicio_fundo`; `repasse_demo`, o repasse proposto que aparece depois da simulação do relato).

### `avisos.json`
Avisos enviados à comunidade (data, texto).

### `demo.json`
Roteiro da simulação do relato do Seu Jorge: transcrição, confirmação, vizinhos que confirmam, novo recuo e texto do alerta.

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

## Simulação do relato

Quem apresenta navega pelas abas. O botão **Simular relato**, no topo, ou o chip **Relato desta madrugada**, dentro da conversa, toca só a conversa do pescador, em cerca de 20 segundos:

1. Seu Jorge (personagem) manda áudio, foto e localização. O agente transcreve e pergunta se entendeu certo. Ele confirma.
2. O cartão da nota surge e a bandeira sobe no mastro fator por fator: localização, maré, onda, histórico e dois vizinhos confirmando. Chega a 88/100.
3. O agente registra o relato e manda o alerta do trecho.

A tela não muda sozinha. No fim, o relato entra no mapa, o alerta do Trecho Pituba chega ao painel do gestor e o índice da empresa desce de 69 para 67, com o repasse proposto à colônia na Rede Segura. As abas que mudaram ganham um ponto vermelho. Entrar ou sair com uma conta não desfaz a simulação. Tocar em **Parar** durante a conversa volta tudo ao começo.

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

## Riscos da apresentação e plano B

| Risco | Plano B |
|---|---|
| Internet do auditório cai ou o 4G da banca está fraco | O app fica em cache depois da primeira visita, mas os dados vêm da API. Sem internet, o mapa mostra a costa salva no app. A equipe deixa os próprios celulares com o app já aberto e as telas visitadas, ou com a URL reserva, que traz os dados no próprio app. |
| QR code aponta para a URL errada ou para um preview que expirou | Usar só a URL de produção (`mare-app-drab.vercel.app`). Imprimir a URL curta embaixo do QR. Testar o QR impresso e projetado antes da banca. |
| A Vercel fica fora do ar ou o deploy quebra | Um deploy quebrado não substitui o que está no ar: a Vercel só troca a produção quando o build passa. Gravar um vídeo da navegação para rodar no telão. |
| Celular antigo ou navegador incomum da banca | Build em ES2019, sem framework, cerca de 70 KB de JS comprimido. Testado em 375 px e no desktop. Se travar, o vídeo de reserva cobre. |
| A banca toca numa aba no meio da simulação | A conversa continua e, no fim, o relato chega às outras telas. O botão "Simular relato" recomeça do zero. |
| Pergunta "isso já funciona?" | Resposta honesta, a mesma da folha "Sobre esta versão": o fluxo é encenado, as coordenadas e o mapa são reais, e o próximo passo é o piloto com a colônia de pescadores de Salvador. |
| A API na Render está dormindo (plano gratuito) | Abrir o site alguns minutos antes. Se ela estiver dormindo, a tela avisa "Ligando o servidor" e tenta de novo sozinha por até 100 segundos. Se passar disso, usar a URL reserva. |
| Login barrado depois de muitas tentativas | O limite é de 20 tentativas por minuto por pessoa. A mensagem pede para esperar um minuto. |
| A API ou o banco caem | A URL reserva (`https://mare-reserva.vercel.app`, build `npm run build:simulada`) não depende da API e mostra as quatro telas com os mesmos dados de exemplo, sem tela de login. |
| Bloqueio de tiles do OSM por excesso de uso | O tráfego da banca é pequeno e fica em cache. Se acontecer, a costa de reserva assume. |

## Antes de apresentar

1. **30 minutos antes:** abrir `https://mare-app-drab.vercel.app` no notebook do telão e esperar o Pescador carregar. Isso acorda a API, que volta a dormir depois de 15 minutos sem uso. Se a apresentação atrasar, recarregar a página a cada 10 minutos.
2. Entrar como gestor (`gestor@mare.example`) e como empresa (`empresa@mare.example`) e sair, para confirmar a senha. A senha não fica no repositório.
3. Abrir `https://mare-reserva.vercel.app` numa segunda aba, já carregada.
4. Nos celulares da equipe: abrir o site, visitar as quatro abas e o mapa, e deixar aberto.
5. Testar o QR code projetado com um celular que nunca abriu o site.
6. Na apresentação: Pescador, **Simular relato**, Mapa (ponto novo e botão Satélite), Gestor (entrar, alerta do Trecho Pituba) e Empresa (sair do gestor, entrar como empresa, índice de 69 para 67 e Rede Segura).
7. Se perguntarem se já funciona: o fluxo do WhatsApp é encenado, as coordenadas e o mapa são reais, e as contas e os dados de exemplo estão descritos em **Sobre esta versão**.

## Estrutura

```
index.html              casca do app (placa, abas e a abertura animada)
src/main.js             carrega os dados (API ou plano B) e só então importa o app
src/app.js              navegação entre telas e acesso às abas Gestor e Empresa
src/simulacao.js        simulação da conversa do pescador
src/lib/api.js          chamadas à API com o token antiforgery
src/lib/sessao.js       entrar, sair e dados do papel da sessão
src/lib/store.js        modelo de dados único (as telas escutam mudanças)
src/lib/modelo.js       regras: status, nota, índice, formatação
src/lib/abertura.js     fecha a abertura quando os dados chegam
src/screens/*.js        as quatro telas e a tela Entrar
src/data/               dados de exemplo (seed da API e plano B) e costa do OSM
public/fonts/           Barlow e Barlow Condensed (servidas pelo próprio app)
public/ilustrado/       protótipo v1 do Arthur, intacto
api/src/Mare.Dominio/   regras da nota, do recuo e do índice, sem dependências
api/src/Mare.Infra/     EF Core, PostgreSQL, Identity, migrations e seed
api/src/Mare.Api/       rotas, sessão em cookie, antiforgery, limites e cabeçalhos
api/tests/              testes do domínio e da API (Testcontainers)
api/Dockerfile          imagem da API (contexto: a raiz do repositório)
docs/plano-backend.md   plano do backend e tabela de decisões técnicas
docs/postman/           coleção do Postman para testar a API
```

## Próximos passos para produção

1. Agente no WhatsApp (API oficial do WhatsApp Business) gravando relatos num banco (por exemplo Postgres ou Supabase), no mesmo formato de `relatos.json`.
2. Integrar a tábua de marés da Marinha e o Copernicus Marine para preencher `mare_altura_m` e `onda_m` de verdade.
3. Gravar os relatos do agente pela API (hoje a API só lê os relatos de exemplo) e abrir cadastro de contas para cada órgão e empresa.
