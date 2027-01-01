## Agent skills

### Issue tracker

Specs e tickets ficam no GitHub Issues (`alissonmds00/LostPets-v2`), via `gh`. Ver `docs/agents/issue-tracker.md`.

### Triage labels

Cinco etiquetas com os nomes padrão: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. Ver `docs/agents/triage-labels.md`.

### Domain docs

Contexto único ("single-context"): `GLOSSARY.md` e `docs/adr/` na raiz. Ver `docs/agents/domain.md`.

## Resumo
<!-- sd:inicio:resumo -->
PWA em pt-BR para divulgar pets perdidos, encontrados e para doação, buscar por proximidade e obter o contato do anunciante com auditoria. Pronto: `listagem-publica` (lista, filtro por tipo e detalhe, sem conta), `autenticacao` (conta pelo Google, senha, termos, Perfil e auditoria; login com o Google real não conferido, issue 45) e `publicar-pet` (publicar com fotos e localização do aparelho, limite por conta, editar o próprio anúncio), `endereco-por-cep` (publicar e editar pelo CEP, pela cidade ou pelo aparelho; conferência de 30 CEPs no mapa pendente, issue 80) `busca-por-raio` (sem conta, filtrar por distância a partir do aparelho ou de um CEP, com a distância na lista e no detalhe) `gerir-anuncio` ("Meus anúncios" e encerramento com desfecho) e `contato-auditoria` (pedir o contato com conta, limite por conta, "Quem pediu o contato" e auditoria) e `moderacao-fotos` (as fotos são verificadas por fila antes de o anúncio ir ao ar, cobertura de foto sensível e fila do administrador com liberar e suspender). Ainda não há alertas nem PWA; da moderação, só a das fotos.
<!-- sd:fim:resumo -->

## Stack e arquitetura
<!-- sd:inicio:stack -->
Node 24 · pnpm 12 · TypeScript 6.0:
- Backend: NestJS 12 (porta 3001) · log estruturado com Pino
- Frontend: Next.js 16 (porta 3000) · Tailwind 4
- Contratos: esquemas Zod 4 em `packages/contracts`
- Dados: PostgreSQL 18 com PostGIS · Drizzle 0.45 · fotos em armazenamento S3 (LocalStack 4.12 em dev e CI)
- Fila: Redis 8 com BullMQ, consumida por um worker à parte (`apps/api/src/worker.ts`); a verificação das fotos usa a OpenAI (simulada em dev e CI)
- Conta: Better Auth (Google, sessão no banco)
- CEP: tabela própria do CNEFE 2022, carregada por comando; o ViaCEP dá só rua e bairro
- Testes: Vitest 5 · Testcontainers · Playwright
- Execução: Docker Compose (infra por padrão, perfil `app` para tudo); CI no GitHub Actions
- Decidido e ainda não implementado: PWA, fotos no R2, deploy em um VPS com web e API em subdomínios (adiado: por ora, só local)
- Estilo arquitetural: monólito modular em níveis. Decisões e motivos ficam em `docs/adr/`.
<!-- sd:fim:stack -->

## Mapa do repositório
<!-- sd:inicio:mapa -->
- `apps/web/`: web em Next.js; telas em `src/anuncios/`, `contato/`, `publicacao/`, `identidade/`, `perfil/` e `termos/`, E2E em `e2e/`
- `apps/api/`: API em NestJS; um diretório por módulo em `src/`, migrations em `drizzle/`, testes em `test/`
- `packages/contracts/`: esquemas usados por web e API, consumidos de `dist/`
- `scripts/carga/`: teste de carga da lista
- `scripts/cep/`: gera a tabela de CEP a partir do CNEFE
- `infra/`: scripts dos contêineres de desenvolvimento
- `docs/produto/`: descoberta e roadmap
- `docs/adr/`: decisões de arquitetura
- `docs/specs/`: uma pasta por feature, com `ESTADO.md`
- `docs/workflow/`: guia, moldes e modelos
- `docs/agents/`: tracker, etiquetas e uso dos documentos de domínio
<!-- sd:fim:mapa -->

## Comandos
<!-- sd:inicio:comandos -->
Os nomes à esquerda são um contrato com o subagent `wf-gates`: troque só o comando.

| Nome | Comando |
|---|---|
| dev | `pnpm run dev` |
| lint | `pnpm run lint` |
| typecheck | `pnpm run typecheck` |
| test:unit | `pnpm run test:unit` |
| test:integration | `pnpm run test:integration` |
| test:e2e | `pnpm run test:e2e` |
| build | `pnpm run build` |
| up | `pnpm run up` |
| health | `pnpm run health` |
| down | `pnpm run down` |
| security | `pnpm run security` |

`up` sobe o sistema inteiro em contêineres. `dev` pede só a infraestrutura (`docker compose up -d --wait`) e o `.env`; o PostgreSQL atende na porta 5433.
<!-- sd:fim:comandos -->

## Convenções de código
<!-- sd:inicio:convencoes -->
- Use os termos do `GLOSSARY.md` em código, testes e textos de tela.
- Módulos por nível: 4 `contato`, `moderacao` · 3 `alertas` · 2 `anuncios` · 1 `identidade` · 0 `localizacao`, `auditoria`.
- A interface pública de um módulo é o seu `index.ts`; o lint cobra as fronteiras.
- Um módulo só chama a interface pública de níveis abaixo e nunca lê tabelas alheias. No sentido contrário, cria tarefa na fila (ADR-0005).
- Toda tarefa de fila suporta repetição e carrega só identificadores.
- Auditoria é gravada na mesma transação da ação. Única exceção: o login, auditado antes de criar a sessão.
- Limites de uso e `whitelist` vêm do `.env`.
<!-- sd:fim:convencoes -->

## Política de testes
<!-- sd:inicio:testes -->
- **Integração primeiro.** Todo critério de aceite (CA-xx) tem pelo menos um teste de integração (backend) ou E2E (fluxo crítico de frontend) com o ID do CA no nome.
- **Unitário só para lógica que a integração não cobre bem**: cálculo puro com muitas combinações, parser, regra com muitas ramificações. Não duplique em unitário o que a integração já cobre. Motivo: teste duplicado custa manutenção e tokens sem aumentar a confiança.
- **Frontend, só o indispensável:** E2E com Playwright dos fluxos críticos do plano de testes, mais unitário de lógica pura complexa. Sem snapshot e sem teste componente a componente. Motivo: testes de UI são frágeis e caros, e a verificação com Playwright nos gates cobre o resto.
- **Backend cobre casos de borda:** entradas inválidas e limites; autorização (sem credencial, papel errado, recurso de outro usuário); concorrência e idempotência; falha ou timeout de dependência externa; vazio e paginação; datas e fusos; duplicidade.
- **Testes pendentes** usam skip com o motivo `pendente: CA-xx`. Ao fim da feature, não pode sobrar nenhum (gate G5).
- Nunca desative, pule ou afrouxe um teste para passar em um gate.
<!-- sd:fim:testes -->

## Git e commits
<!-- sd:inicio:git -->
- Conventional Commits: `tipo(escopo): resumo no imperativo`. Tipos: feat, fix, refactor, test, docs, chore, build, ci, perf, revert. Use `!` para quebra de compatibilidade.
- Rodapés: `Refs: <ticket ou BUG-xx>` e `CA: CA-xx`.
- Um commit por ticket na branch de integração (`feat/<slug>`). Cada correção em um commit `fix` separado.
- Nunca commitar direto em `main`. O PR entra por rebase merge (squash se houver commits de merge).
<!-- sd:fim:git -->

## Onde está cada coisa
<!-- sd:inicio:ponteiros -->
- Termos do domínio: `GLOSSARY.md`
- Decisões de arquitetura: `docs/adr/` (índice e registro leve em `docs/adr/README.md`)
- Produto e design: `PRODUCT.md`, `DESIGN.md`
- Escopo, requisitos e ordem das features: `docs/produto/descoberta.md` e `docs/produto/roadmap.md`
- Features em andamento: `docs/specs/<slug>/ESTADO.md`
- Workflow, moldes e subagents: `docs/workflow/GUIA.md`
<!-- sd:fim:ponteiros -->

## Proibido
<!-- sd:inicio:limites -->
- Commitar segredos, `.env` ou credenciais.
- Editar migrations já aplicadas; crie uma nova.
- Alterar arquivos fora do escopo do ticket em andamento sem registrar o motivo.
- Gravar, registrar em log ou devolver a localização exata: só a aproximada existe (ADR-0002).
- Incluir o contato do anunciante em HTML ou resposta pública.
- Colocar dado pessoal em logs ou tarefas de fila.
<!-- sd:fim:limites -->

## Instruções de compactação
<!-- sd:inicio:compactacao -->
Ao compactar, preserve: a etapa atual do workflow e o caminho do `ESTADO.md`; as decisões tomadas na sessão e os seus motivos; os testes falhando, com a mensagem de erro; os arquivos alterados e ainda não commitados; as pendências abertas.
Descarte: saídas completas de ferramentas, logs, conteúdo de arquivos que podem ser relidos e explorações que não levaram a nenhuma decisão.
<!-- sd:fim:compactacao -->
