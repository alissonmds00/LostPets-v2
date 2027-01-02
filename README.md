# Lost Pets

<!-- sd:inicio:resumo -->
Aplicação web para divulgar pets perdidos, encontrados e para doação.

Quem perde ou encontra um pet precisa falar rápido com a pessoa certa, perto dali. O Lost Pets mostra os anúncios mais próximos e libera o contato a quem está autenticado, sem expor a localização exata de ninguém. É um projeto de portfólio.
<!-- sd:fim:resumo -->

## Funcionalidades
<!-- sd:inicio:funcionalidades -->
Planejadas para o MVP. Já existem a consulta sem conta, com lista, filtro por tipo e detalhe, e a publicação com fotos e localização do aparelho, pelo CEP ou pela cidade, com edição do próprio anúncio, a lista dos próprios anúncios e o encerramento com desfecho, o filtro por distância, a partir do aparelho ou de um CEP, o pedido de contato, com limite por conta, auditoria e a lista de quem pediu, e a verificação automática das fotos, com a fila do administrador; os demais itens ainda não. Também já existe a conta: entrar com o Google ou com senha, aceitar os termos, editar o nome e sair:

- Consultar anúncios sem criar conta e filtrar por distância
- Publicar com fotos, usando a localização do aparelho, o CEP ou a cidade
- Obter o contato do anunciante, com limite de uso e auditoria
- Verificar as fotos automaticamente, com decisão do administrador nos casos retidos ou atrasados
- Denunciar anúncios e usuários
- Instalar no celular e receber alertas de novos anúncios na região
- Excluir a conta, com regras de retenção claras
<!-- sd:fim:funcionalidades -->

## Arquitetura
<!-- sd:inicio:arquitetura -->
Monólito modular: uma aplicação web em Next.js conversa com uma API em NestJS, planejada em sete módulos de domínio com dependência em um só sentido (hoje existem os de contato, moderação, anúncios, identidade, localização e auditoria). Os dados ficam no PostgreSQL. A verificação das fotos passa por uma fila no Redis, consumida por um worker, um processo à parte com a mesma imagem da API.

Stack em uso: NestJS 12 · Next.js 16 e Tailwind 4 · PostgreSQL 18 com PostGIS e Drizzle · Better Auth · sharp · Redis com BullMQ · Docker Compose. As fotos são verificadas pela API de moderação da OpenAI; em desenvolvimento e nos testes, uma simulada a substitui.
As decisões, as alternativas consideradas e os tradeoffs estão em [`docs/adr/`](docs/adr/README.md).
<!-- sd:fim:arquitetura -->

## Como rodar
<!-- sd:inicio:rodar -->
Pré-requisitos: Node 24, pnpm 12 (`corepack enable`) e Docker.

Sistema inteiro em contêineres, com os anúncios de exemplo:

```sh
pnpm install
pnpm run up
docker compose --profile app exec api node dist/seed/main.js
```

A aplicação fica em <http://localhost:3000> e a API em <http://localhost:3001>. `pnpm run health` confere as duas, e `pnpm run down` derruba tudo.

Para desenvolver, só a infraestrutura roda em contêineres:

```sh
cp .env.example .env
docker compose up -d --wait   # PostgreSQL na porta 5433, LocalStack na 4566, Redis na 6380 e OpenAI simulada na 4010
pnpm --filter @lost-pets/api run migrate
pnpm --filter @lost-pets/api run seed
pnpm run dev
```

O login e a publicação usam estas variáveis, todas obrigatórias na API, menos onde a tabela diz que são do worker. Quem já tem um `.env` precisa copiá-las do `.env.example`; o Compose assume os mesmos valores quando elas faltam.

| Variável | Para que serve |
|---|---|
| `WEB_URL` | endereço do site visto pelo navegador |
| `API_URL_PUBLICA` | endereço da API visto pelo navegador, na ida ao Google e na volta; o web também a usa |
| `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` | credencial OAuth do Google Cloud, com `API_URL_PUBLICA` + `/entrar/google/retorno` como endereço de retorno |
| `SEGREDO_DA_SESSAO` | assina o cookie de sessão; 32 caracteres ou mais |
| `SENHA_LIMITE_DE_ERROS` | erros de senha na mesma conta que bloqueiam a senha dela |
| `SENHA_BLOQUEIO_EM_MINUTOS` | minutos em que os erros somam, e também a duração do bloqueio |
| `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID` e `S3_SECRET_ACCESS_KEY` | armazenamento das fotos |
| `REDIS_URL` | endereço do Redis da fila; a API e o worker a exigem |
| `OPENAI_URL` e `OPENAI_API_KEY` | endereço, com o `/v1`, e chave da OpenAI, que verifica as fotos; só o worker as exige. As do `.env.example` levam à simulada do Compose |
| `OPENAI_PRAZO_EM_MS` e `VERIFICACAO_ATRASO_EM_MS` | prazo de cada chamada à OpenAI e a primeira espera entre as 5 tentativas, que dobra a cada uma; só no worker |
| `VIACEP_URL` | endereço do ViaCEP, de onde vêm a rua e o bairro na consulta de CEP |
| `CEP_LIMITE` e `CEP_PERIODO_EM_MINUTOS` | quantos CEPs cada conta consulta, e em quantos minutos |
| `FOTO_TAMANHO_MAXIMO_EM_BYTES` | tamanho máximo de cada foto; o web também a exige |
| `ANUNCIOS_LIMITE` e `ANUNCIOS_PERIODO_EM_DIAS` | quantos anúncios cada conta publica, e em quantos dias |
| `CONTATO_LIMITE_EM_24_HORAS` e `CONTATO_LIMITE_EM_30_DIAS` | quantos contatos cada conta pede em 24 horas e em 30 dias |

Com os valores fictícios do `.env.example`, tudo funciona, menos o login com o Google.

O papel de administrador só é concedido direto no banco, a uma conta que já existe (o e-mail é gravado em minúsculas):

```sh
docker compose exec banco psql -U lostpets -d lostpets -c "UPDATE conta SET papel = 'administrador' WHERE email = 'pessoa@exemplo.com';"
```
<!-- sd:fim:rodar -->

## Testes
<!-- sd:inicio:testes -->
| Comando | O que verifica |
|---|---|
| `pnpm run lint` | código e fronteiras entre módulos da API |
| `pnpm run typecheck` | tipos |
| `pnpm run test:unit` | lógica pura |
| `pnpm run test:integration` | API, com PostgreSQL, Redis e LocalStack em Testcontainers |
| `pnpm run test:e2e` | navegador (Playwright), com o sistema inteiro em contêineres; usa as portas 3000, 3001 e 3002 |
| `pnpm run build` | build de produção |
| `pnpm run security` | segredos no histórico do Git (gitleaks em contêiner) |
| `pnpm run carga` | p95 das listas e do pedido de contato até 300 ms com 10 mil anúncios, em um PostgreSQL descartável; não entra na CI |

A CI (`.github/workflows/ci.yml`) roda essas verificações em paralelo a cada PR, sem segredos.

Fronteiras entre módulos: um módulo só importa o `index.ts` de um módulo de nível abaixo do seu (níveis no `CLAUDE.md`).

A estratégia de testes (o que é coberto e em que nível) está no `CLAUDE.md`, seção "Política de testes".
<!-- sd:fim:testes -->

## Estrutura
<!-- sd:inicio:estrutura -->
```text
apps/
  web/        aplicação Next.js
  api/        API NestJS
packages/
  contracts/  esquemas Zod usados por web e API
docs/
  produto/    descoberta e roadmap
  adr/        decisões de arquitetura
  specs/      uma pasta por feature
  workflow/   guia, moldes e modelos
GLOSSARY.md   termos do domínio
PRODUCT.md    contexto de produto e design
```
<!-- sd:fim:estrutura -->

## Como contribuir
<!-- sd:inicio:contribuir -->
O desenvolvimento segue o workflow descrito em [`docs/workflow/GUIA.md`](docs/workflow/GUIA.md), com commits no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/).
<!-- sd:fim:contribuir -->

## Status
<!-- sd:inicio:status -->
Concluída: `listagem-publica`, a primeira feature do [roadmap](docs/produto/roadmap.md). Falta escolher as fotos reais dos exemplos ([issue 23](https://github.com/alissonmds00/LostPets-v2/issues/23)). O histórico da entrega fica no [`ESTADO.md`](docs/specs/listagem-publica/ESTADO.md).

Concluída: `autenticacao` ([`ESTADO.md`](docs/specs/autenticacao/ESTADO.md)). Falta conferir o login com o Google real ([issue 45](https://github.com/alissonmds00/LostPets-v2/issues/45)). O deploy foi adiado; por enquanto, o sistema roda só localmente.

Concluída: `publicar-pet`, publicação e edição de anúncios ([`ESTADO.md`](docs/specs/publicar-pet/ESTADO.md)). Falta cronometrar uma publicação pelo celular ([issue 66](https://github.com/alissonmds00/LostPets-v2/issues/66)).

Concluída: `endereco-por-cep`, localização pelo CEP ou pela cidade ([`ESTADO.md`](docs/specs/endereco-por-cep/ESTADO.md)). Falta conferir 30 CEPs no mapa ([issue 80](https://github.com/alissonmds00/LostPets-v2/issues/80)).

Concluída: `busca-por-raio`, filtro por distância, sem conta ([`ESTADO.md`](docs/specs/busca-por-raio/ESTADO.md)). Ficaram seis bugs de gravidade baixa ([`bugs.md`](docs/specs/busca-por-raio/bugs.md)).

Concluída: `gerir-anuncio`, lista dos próprios anúncios e encerramento com desfecho ([`ESTADO.md`](docs/specs/gerir-anuncio/ESTADO.md)).

Concluída: `contato-auditoria`, pedido de contato com limite, auditoria e lista de quem pediu ([`ESTADO.md`](docs/specs/contato-auditoria/ESTADO.md)). Faltam as conferências com leitor de tela e de contraste ([`bugs.md`](docs/specs/contato-auditoria/bugs.md)).

Concluída: `moderacao-fotos`, verificação automática das fotos e fila do administrador ([`ESTADO.md`](docs/specs/moderacao-fotos/ESTADO.md)). Faltam as conferências com leitor de tela, aparelho físico e a OpenAI real.
<!-- sd:fim:status -->
