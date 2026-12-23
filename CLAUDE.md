## Agent skills

### Issue tracker

Specs e tickets ficam no GitHub Issues (`alissonmds00/LostPets-v2`), via `gh`. Ver `docs/agents/issue-tracker.md`.

### Triage labels

Cinco etiquetas com os nomes padrão: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. Ver `docs/agents/triage-labels.md`.

### Domain docs

Contexto único ("single-context"): `GLOSSARY.md` e `docs/adr/` na raiz. Ver `docs/agents/domain.md`.

## Resumo
<!-- sd:inicio:resumo -->
PWA em pt-BR para divulgar pets perdidos, encontrados e para doação, buscar por proximidade e obter o contato do anunciante com auditoria. Primeira feature (`listagem-publica`) em definição: ainda não há código.
<!-- sd:fim:resumo -->

## Stack e arquitetura
<!-- sd:inicio:stack -->
Versões decididas, ainda sem manifestos (Node 24 · pnpm 12 · TypeScript 6.0):
- Backend: NestJS 12 (porta 3001) · Better Auth (Google, sessão no banco)
- Frontend: Next.js 16 (porta 3000) · Tailwind 4 · PWA
- Contratos: esquemas Zod 4 em `packages/contracts`
- Dados: PostgreSQL 18 com PostGIS · Drizzle 0.45 · Redis com BullMQ · fotos no R2 (LocalStack 4.12 em dev e CI)
- Testes: Vitest 5 · Testcontainers · Playwright
- Execução: Docker Compose (infra por padrão, perfil `app` para tudo) em um VPS; web e API em subdomínios
- Estilo arquitetural: monólito modular em níveis. Decisões e motivos ficam em `docs/adr/`.
<!-- sd:fim:stack -->

## Mapa do repositório
<!-- sd:inicio:mapa -->
- `docs/produto/`: descoberta e roadmap
- `docs/adr/`: decisões de arquitetura
- `docs/specs/`: uma pasta por feature, com `ESTADO.md`
- `docs/workflow/`: guia, moldes e modelos
- `docs/agents/`: tracker, etiquetas e uso dos documentos de domínio
- `apps/web/`, `apps/api/`, `packages/contracts/`: planejados; nascem em `listagem-publica`
<!-- sd:fim:mapa -->

## Comandos
<!-- sd:inicio:comandos -->
Os nomes à esquerda são um contrato com o subagent `wf-gates`: troque só o comando.

| Nome | Comando |
|---|---|
| dev | `TODO(verificar): ainda não há manifesto` |
| lint | `TODO(verificar): ainda não há manifesto` |
| typecheck | `TODO(verificar): ainda não há manifesto` |
| test:unit | `TODO(verificar): ainda não há manifesto` |
| test:integration | `TODO(verificar): ainda não há manifesto` |
| test:e2e | `TODO(verificar): ainda não há manifesto` |
| build | `TODO(verificar): ainda não há manifesto` |
| up | `TODO(verificar): ainda não há manifesto` |
| health | `TODO(verificar): ainda não há manifesto` |
| down | `TODO(verificar): ainda não há manifesto` |
| security | `TODO(verificar): ainda não há manifesto` |
<!-- sd:fim:comandos -->

## Convenções de código
<!-- sd:inicio:convencoes -->
- Use os termos do `GLOSSARY.md` em código, testes e textos de tela.
- Módulos por nível: 4 `contato`, `moderacao` · 3 `alertas` · 2 `anuncios` · 1 `identidade` · 0 `localizacao`, `auditoria`.
- Um módulo só chama a interface pública de níveis abaixo e nunca lê tabelas alheias. No sentido contrário, cria tarefa na fila (ADR-0005).
- Toda tarefa de fila suporta repetição e carrega só identificadores.
- Auditoria é gravada na mesma transação da ação.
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
