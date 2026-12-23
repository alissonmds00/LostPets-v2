# <Nome do projeto>

<!-- sd:inicio:resumo -->
<Uma ou duas frases: o que o sistema faz e para quem.>
<!-- sd:fim:resumo -->

## Stack e arquitetura
<!-- sd:inicio:stack -->
- Backend: <linguagem · framework · versão>
- Frontend: <framework · estilização · versão>
- Dados: <banco · ORM/driver · migrações>
- Execução: <Docker/Compose · cloud>
- Estilo arquitetural: <ex.: monólito modular em camadas>. Decisões e motivos ficam em `docs/adr/`.
<!-- sd:fim:stack -->

## Mapa do repositório
<!-- sd:inicio:mapa -->
- `<pasta>/`: <responsabilidade em poucas palavras>
<!-- sd:fim:mapa -->

## Comandos
<!-- sd:inicio:comandos -->
Os nomes à esquerda são um contrato com o subagent `wf-gates`: troque só o comando.

| Nome | Comando |
|---|---|
| dev | `<...>` |
| lint | `<...>` |
| typecheck | `<...>` |
| test:unit | `<...>` |
| test:integration | `<...>` |
| test:e2e | `<...>` |
| build | `<...>` |
| up | `<...>` |
| health | `<...>` |
| down | `<...>` |
| security | `<opcional: auditoria de dependências + varredura de segredos>` |
<!-- sd:fim:comandos -->

## Convenções de código
<!-- sd:inicio:convencoes -->
- <nomenclatura, organização por feature ou camada, tratamento de erros, logs, validação de entrada>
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
- Nunca commitar direto em `<branch_base>`. O PR entra por rebase merge (squash se houver commits de merge).
<!-- sd:fim:git -->

## Onde está cada coisa
<!-- sd:inicio:ponteiros -->
- Termos do domínio: `GLOSSARY.md`
- Decisões de arquitetura: `docs/adr/` (índice e registro leve em `docs/adr/README.md`)
- Produto e design: `PRODUCT.md`, `DESIGN.md`
- Features em andamento: `docs/specs/<slug>/ESTADO.md`
- Workflow, moldes e subagents: `docs/workflow/GUIA.md`
<!-- sd:fim:ponteiros -->

## Proibido
<!-- sd:inicio:limites -->
- Commitar segredos, `.env` ou credenciais.
- Editar migrations já aplicadas; crie uma nova.
- Alterar arquivos fora do escopo do ticket em andamento sem registrar o motivo.
- <restrições específicas do projeto>
<!-- sd:fim:limites -->

## Instruções de compactação
<!-- sd:inicio:compactacao -->
Ao compactar, preserve: a etapa atual do workflow e o caminho do `ESTADO.md`; as decisões tomadas na sessão e os seus motivos; os testes falhando, com a mensagem de erro; os arquivos alterados e ainda não commitados; as pendências abertas.
Descarte: saídas completas de ferramentas, logs, conteúdo de arquivos que podem ser relidos e explorações que não levaram a nenhuma decisão.
<!-- sd:fim:compactacao -->
