# Plano do backend · entrega de 20/12/2026

Objetivo: a M.A.R.E passa a ter backend em **C# e ASP.NET Core (.NET 10)**, com **PostgreSQL** e **login para o gestor e para a empresa**. O front continua em Vite com JavaScript puro: as telas não são redesenhadas, só passam a ler os dados da API.

## Decisões

| Decisão | Motivo | Data |
| --- | --- | --- |
| Backend em C# e ASP.NET Core (.NET 10), API REST | Padrão de entrega | 15/12/2026 |
| Front continua em Vite com JavaScript | O padrão só exige o backend em C#; as quatro telas estão prontas e revisadas | 15/12/2026 |
| PostgreSQL com EF Core (Npgsql), nomes em `snake_case` | Banco relacional com migrations versionadas | 15/12/2026 |
| Escopo completo: banco, login, isolamento por território e testes | Cabe até 20/12 | 15/12/2026 |
| A demo guiada entra sozinha com contas de demonstração | A banca não digita nada e os 40 segundos continuam iguais | 15/12/2026 |
| Os passos encenados da demo (relato do Seu Jorge, recuo novo, alerta) continuam só no navegador | O agente de WhatsApp não existe; gravar a encenação no banco sujaria os dados a cada apresentação | 15/12/2026 |
| Pescador e Mapa continuam públicos, sem login | Quem relata não tem conta; o mapa é público por definição | 15/12/2026 |
| A entidade `Mare` se chama `MareGrande` no C# (tabela `mares`) | Uma classe `Mare` colidiria com o namespace `Mare` | 15/12/2026 |
| Os JSON de `src/data` usados no seed ficam embutidos na DLL do `Mare.Infra` | O seed não depende de caminho de pasta, nem no contêiner nem nos testes; o build do Docker usa a raiz do repositório como contexto | 15/12/2026 |
| `GET /api/publico` devolve `{ pontos, relatos, mares, territorios }`, cada bloco no formato do arquivo de mesmo nome | O front troca os `import` dos JSON pela API sem mudar as telas | 15/12/2026 |
| Ficam fora da API: `curva_demo`, `preco_mensal_por_trecho` e `extensao_padrao_km` (nenhuma tela usa), `proximos` e `medicoes_tecnicas` (texto editorial, sem dado monitorado), e de `rede-segura.json` o nome da colônia, a regra e o `repasse_demo` | O front continua lendo esses trechos de um arquivo estático, sem contrato nem valores; o `repasse_demo` é encenação | 15/12/2026 |
| A nota do relato não é gravada: é sempre a soma dos cinco fatores | Uma fonte só; o seed recusa um relato cuja nota não bata com a soma | 15/12/2026 |
| O índice do território arredonda meio para cima, como o `Math.round` do navegador | O `Math.Round` do .NET daria 66 onde a tela mostra 67 (demo: 66,5) | 15/12/2026 |
| Organização de gestão do seed: "Gestão pública (demonstração)" | Não usar o nome de um órgão real numa conta fictícia, para não sugerir parceria | 15/12/2026 |
| Migrations aplicadas na inicialização da API (`Banco:AplicarMigracoes=false` desliga) | Uma instância só, sem etapa de deploy separada | 15/12/2026 |
| RLS ligado em todas as tabelas, sem política | No Supabase, o schema `public` também sai pela API REST automática dele | 15/12/2026 |
| PostgreSQL local `mare-postgres` na porta 5433, imagem `postgres:17-alpine` (a mesma dos testes) | A 5432 fica livre para outros projetos; senha no `.env`, fora do git | 15/12/2026 |
| A demo entra por `POST /api/sessao/demonstracao` (`{ "papel": "gestor" }` ou `"empresa"`), sem senha, só em Development e Demonstracao com `Demonstracao:EntradaAutomatica=true` | Entrar com e-mail e senha poria a senha das contas no JavaScript publicado | 15/12/2026 |
| A sessão aberta pela entrada da demo é só de leitura: `POST /api/gestor/avisos` responde 403 | Quem abrir a demo pública não grava avisos no banco; a encenação já é só do navegador | 15/12/2026 |
| Contas de demonstração: `gestor@`, `empresa@` e `outra.empresa@mare.example`, com a senha de `Banco:SenhaDemonstracao` | Domínio reservado `.example`, que não existe; senha só em user secrets ou variável de ambiente | 15/12/2026 |
| Login e logout devolvem um `XSRF-TOKEN` novo | O token é ligado ao usuário; o front não precisa buscar outro depois de entrar ou sair | 15/12/2026 |
| Chaves do Data Protection no Postgres sem cifra própria (o aviso "No XML encryptor" é esperado) | Ficam protegidas pelo acesso ao banco e pelo RLS, como na Rotta | 15/12/2026 |
| Endereço inexistente responde 404 para todos | Sem isso, a exigência de sessão por padrão responderia 401 | 15/12/2026 |
| Conteúdo editorial (próximos territórios, medição da Defesa Civil, nome da colônia, regra e repasse encenado) passa para `src/data/conteudo.json` | O build com a API não empacota contrato, valores, repasses nem avisos; só o build do plano B traz os JSON | 16/12/2026 |
| `main.js` carrega os dados e só então importa `app.js` (o antigo `main.js`) | `modelo.js` e as telas leem os dados ao importar; sem top-level await por causa do `es2019` | 16/12/2026 |
| Plano B por modo do Vite: `npm run dev:simulada` e `npm run build:simulada` (`.env.simulada`) | Funciona igual no Windows e na Vercel, sem variável de ambiente na linha de comando | 16/12/2026 |
| A tela da empresa mostra o território contratado pela empresa da sessão, não mais o T1 fixo; empresa sem contrato vê um aviso no lugar do painel | Prepara para mais de um cliente sem mudar o visual | 16/12/2026 |
| Num POST ou DELETE que volta 400, o front busca um token antiforgery novo e tenta uma vez mais | Cookie não separa por porta: um `XSRF-TOKEN` de outro app em `localhost`, ou um token velho, travaria o login | 16/12/2026 |
| A entrada da demo tem limite próprio (`Demonstracao:EntradasPorMinuto`, padrão 120 por IP) | Os celulares da banca costumam sair pelo mesmo IP; o limite de 5 do login barraria a demo | 16/12/2026 |
| O botão "acionar equipe" do alerta do gestor continua só no navegador | Faz parte da encenação da demo; `POST /api/gestor/avisos` fica pronto para o uso real | 16/12/2026 |
| Em desenvolvimento, o Vite encaminha `/api` para a API em HTTPS (`https://localhost:7280`) | Os cookies da sessão e do antiforgery são `Secure`; pelo celular na rede local (`--host`, HTTP) o login não funciona, use o plano B ou o deploy | 16/12/2026 |
| Tela Entrar como cartão centrado sobre uma cena de praia de tela cheia (céu, sol, mar e areia), com a placa azul no topo do cartão | Pedido do dono: login centralizado e com fundo do site; usa os tokens e a chapa da placa do DESIGN.md | 16/12/2026 |
| Nomes das contas e organizações de exemplo sem "(demonstração)" e sem prefixo na faixa da sessão; o aviso de que são exemplo fica só na folha Sobre esta versão | Regra do DESIGN.md: nenhuma etiqueta de exemplo na tela, o que é exemplo é dito uma vez na folha Sobre | 16/12/2026 |
| Sai a demo guiada de 40 s e a entrada automática no front; fica o botão "Simular relato", que toca só a conversa do pescador e manda o relato para o mapa, o gestor e a empresa sem trocar de tela | Pedido do dono: na apresentação ele navega pelas telas e entra com as contas. A simulação fica guardada no store e sobrevive a entrar e sair. A rota `POST /api/sessao/demonstracao` fica na API, desligada fora do ambiente de demonstração; no dia 19 o deploy a deixa desligada | 16/12/2026 |
| O botão "Mapa de reserva" vira "Satélite" (imagens da Esri com nomes de lugares); a costa salva no app continua por baixo, só para quando não há internet | Pedido do dono: o mapa de reserva deixava tudo cinza. As imagens da Esri já eram usadas nos recortes, com crédito e cache no service worker | 16/12/2026 |
| Abertura animada no index.html, uma vez por sessão (marca em `sessionStorage`, sem dado pessoal), e que espera os dados chegarem | Pedido do dono. Ficar no HTML faz a cena pintar antes do JS; servir de tela de carga evita a tela "Carregando" | 16/12/2026 |
| A imagem Docker roda com `ASPNETCORE_ENVIRONMENT=Demonstracao` e a porta de `PORT` | O seed dos dados de exemplo só roda em Development ou Demonstracao; a Render informa a porta em `PORT` | 16/12/2026 |
| Na Render, `Proxy__Saltos=2` (Vercel e Render) | Testado com a imagem local: o limite de login conta por pessoa e um IP inventado no começo do `X-Forwarded-For` não é usado. Conferir no deploy que o limite não junta todo mundo no IP da Vercel | 16/12/2026 |
| Na Render, `Proxy__Saltos=4`, sem exigir simetria entre `X-Forwarded-For` e `X-Forwarded-Proto`, e um segundo limite do login por `CF-Connecting-IP` (`Proxy__CabecalhoBorda`, padrão 60 por minuto) | Conferido no deploy: com 2 saltos nenhum login era barrado. A Render manda 1 `X-Forwarded-Proto` e um `X-Forwarded-For` com cliente, saída da Vercel, Cloudflare e balanceador, e o ASP.NET desistia pela diferença de quantidade. Direto na Render, um IP inventado chega com o mesmo formato; o IP da borda a Cloudflare sobrescreve, então ele segura quem troca de IP a cada tentativa | 16/12/2026 |
| Log de comandos SQL do EF Core em `Warning` no `appsettings.json` | Em produção cada consulta virava uma linha de log; os logs não registram senha nem cookie (conferido no container) | 16/12/2026 |
| Front na Vercel com `nosniff`, `frame-ancestors 'none'` e `Referrer-Policy`; sem CSP completa | Uma CSP completa precisaria liberar os tiles, a Esri, o script e o estilo da abertura; fica para depois da entrega | 16/12/2026 |
| CI com três jobs: testes da API, os dois builds do front (com a checagem de que o build com API não leva os JSON do plano B) e a imagem Docker | Pega quebra no Dockerfile antes da Render | 16/12/2026 |
| Deploy da API pelo Blueprint `render.yaml`, como no Rotta: região Virginia, `PORT=8080`, `Login__TentativasPorMinuto=20`, e só a string de conexão e a senha das contas digitadas no painel | Mesmo caminho já usado e testado em outro projeto do dono; os segredos nunca entram no repositório | 16/12/2026 |

## Estrutura

```text
mare-app/
├── src/, public/, index.html     front (já existe)
├── api/
│   ├── Mare.sln
│   ├── src/
│   │   ├── Mare.Api/            endpoints, sessão, antiforgery, limite de tentativas, ProblemDetails
│   │   ├── Mare.Dominio/        regras de src/lib/modelo.js: status do ponto, nota de confiança, índice do território
│   │   └── Mare.Infra/          EF Core, migrations, seed a partir de src/data/*.json, Identity
│   └── tests/
│       ├── Mare.Dominio.Tests/  xUnit
│       └── Mare.Api.Tests/      xUnit, WebApplicationFactory, Testcontainers com PostgreSQL
└── docker-compose.yml           PostgreSQL local
```

## Modelo de dados

| Entidade | Origem hoje | Observação |
| --- | --- | --- |
| `Mare` | `mares.json` | Maré grande: data, preamar, altura |
| `Ponto` | `pontos.json` | Ponto fixo com coordenadas reais e recuo acumulado por maré (`RecuoPorMare`) |
| `Territorio` | `territorios.json` | Trecho de 5 km com a linha da costa; status `contratado` ou `disponivel` |
| `Organizacao` | novo | Tipo `Gestao` (prefeitura, Estado, Defesa Civil) ou `Empresa` |
| `Contrato` | `territorios.json` | Liga uma empresa a um território: início, mensalidade, percentual da Rede Segura |
| `Relato` | `relatos.json` | Nunca guarda o nome de quem relatou; fatores e nota de 0 a 100 |
| `Aviso` | `avisos.json` | Aviso enviado à comunidade |
| `Repasse` | `rede-segura.json` | Repasse da Rede Segura, por território |
| `Usuario` | novo | ASP.NET Core Identity, com papel `Gestor` ou `Empresa` e a organização |

## Rotas

| Método e rota | Quem pode | O que devolve |
| --- | --- | --- |
| `GET /api/publico` | Todos | Pontos, relatos (sem dado pessoal), marés, territórios **sem contrato e sem valores**, limiares |
| `POST /api/sessao` | Todos | Login |
| `GET /api/sessao` | Logado | Quem sou eu: nome, papel, organização |
| `DELETE /api/sessao` | Logado | Sair |
| `GET /api/gestor` | `Gestor` | Relatos completos, avisos, todos os territórios com contrato |
| `POST /api/gestor/avisos` | `Gestor` | Registra um aviso à comunidade |
| `GET /api/empresa` | `Empresa` | Só os territórios contratados pela empresa logada, com contrato e repasses |
| `GET /api/empresa/territorios/{id}` | `Empresa` | Um território da empresa; de outra empresa responde `404` |

Erros em ProblemDetails com um campo `mensagem` em português. `401` sem sessão, `403` papel errado, `404` recurso de outra empresa.

## Segurança

- Senha com o hash do Identity. Sessão em cookie `HttpOnly`, `Secure`, `SameSite=Strict`. Nada de token no `localStorage`.
- Antiforgery global em toda rota que altera dados: cookie `XSRF-TOKEN` e cabeçalho `X-XSRF-TOKEN`.
- Limite de tentativas no login, com mensagem que não diz se o e-mail existe.
- A visibilidade da empresa fica num lugar só (filtro global do EF Core pelo usuário da sessão).
- Segredos só em variáveis de ambiente ou user secrets.
- Mesmo site: a Vercel encaminha `/api/*` para a API, sem CORS.

## Testes obrigatórios

- Domínio: status por recuo, cada fator da nota, faixas da nota, índice do território.
- API: cada rota com o papel certo, o papel errado e sem sessão.
- **Isolamento:** uma empresa sem contrato no Trecho Pituba não lista, não abre e não vê repasses dele (`404`); a empresa não abre rotas do gestor (`403`); a rota pública não expõe contrato, cliente nem valores.
- Antiforgery: `POST` sem o token responde `400` e não grava nada.

## Front

- `src/data/index.js` passa a carregar `/api/publico` antes de montar as telas. O formato dos dados não muda.
- Com `VITE_API_SIMULADA=true`, continua lendo os JSON empacotados: é o plano B sem internet.
- Tela **Entrar**. As abas Gestor e Empresa pedem sessão; `401` leva para Entrar.
- **Simular relato**: toca a conversa do pescador; quem apresenta entra com as contas e navega pelas abas.
- O service worker não guarda nada de `/api`.

## Cronograma

| Data | Entrega |
| --- | --- |
| 15/12 | Repositório, plano, solução `api/` com as três camadas, PostgreSQL local |
| 16/12 | Entidades, migrations, seed dos JSON, rota pública, regras do domínio com testes |
| 17/12 | Identity, sessão, antiforgery, limite de tentativas, rotas do gestor e da empresa, testes de isolamento |
| 18/12 | Front ligado à API, tela Entrar, demo com login automático, plano B |
| 19/12 | Deploy (banco, API e front), CI, README |
| 20/12 | Ensaio e entrega |

**Se o prazo apertar, corte nesta ordem:** o envio de aviso pelo gestor; o CI; a rota de um território específico.
**Não corte:** login, isolamento e o teste dele, a simulação do relato.
