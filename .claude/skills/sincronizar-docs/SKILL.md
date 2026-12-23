---
name: sincronizar-docs
description: Cria ou atualiza CLAUDE.md (para agentes) e README.md (para pessoas) a partir dos artefatos da descoberta (descoberta.md, docs/adr/, GLOSSARY.md, PRODUCT.md, DESIGN.md) e do código. Use ao final de uma entrevista grill-with-docs, ou quando uma decisão de arquitetura, um comando ou uma convenção do projeto mudar.
argument-hint: "[pasta-da-feature, ex.: docs/specs/reserva-armarios]"
effort: medium
---

# sincronizar-docs

Objetivo: deixar `CLAUDE.md` e `README.md` fiéis ao que foi decidido e ao que existe no código, sem duplicar o que já tem um dono em outro arquivo.

## Entradas

Pasta da feature: `$ARGUMENTS`. Se vier vazia, use a pasta em `docs/specs/` cujo `ESTADO.md` foi modificado por último.

Fontes, em ordem de autoridade. Quando duas fontes divergirem, vence a de cima, e você reporta a divergência:

1. **Código e manifestos** (`package.json`, `pyproject.toml`, `go.mod`, `Makefile`, `docker-compose*`, `.github/workflows/`), para comandos e versões. O que roda vence o que está escrito.
2. **`docs/adr/`**: ADRs aceitos e o registro leve do `docs/adr/README.md`.
3. **`<pasta>/descoberta.md`** e a spec, se já existir.
4. **`GLOSSARY.md`, `PRODUCT.md`, `DESIGN.md`**: só para apontar o caminho, nunca para copiar o conteúdo.

## Saídas

### CLAUDE.md (para agentes)

- Parta de `templates/CLAUDE.md.tpl`. Cada seção é um bloco gerenciado entre marcadores.
- **Limite de 150 linhas.** Motivo: o arquivo é carregado em toda sessão e em todo subagent, então cada linha custa tokens o tempo todo. Detalhe que só serve a uma tarefa vai para um documento próprio ou para uma skill, com um link.
- Inclua só o que um agente precisa em qualquer tarefa: resumo, stack, mapa do repositório, comandos, convenções, política de testes, git, ponteiros, proibições e instruções de compactação.
- **Comandos:** escreva só os que existem de fato (confira nos manifestos e scripts). Se faltar algum, deixe `TODO(verificar): <o que falta>`. Nunca invente. Motivo: o `wf-gates` executa esses comandos literalmente.
- **Política de testes:** copie o bloco do template sem reescrever. É a regra do usuário e a fonte canônica que os moldes e os subagents citam.
- Os nomes à esquerda da tabela de comandos (`lint`, `typecheck`, `test:unit`...) são um contrato com o `wf-gates`: não os renomeie.

### README.md (para pessoas)

- Parta de `templates/README.md.tpl`.
- Cubra o que é, por que existe, como rodar, como testar, a arquitetura em um parágrafo (com link para `docs/adr/`) e o status.
- Não inclua instruções para agentes; elas ficam no `CLAUDE.md`.

## Regras de atualização (idempotente)

- Edite só o conteúdo entre `<!-- sd:inicio:<secao> -->` e `<!-- sd:fim:<secao> -->`. O texto fora dos marcadores pertence ao usuário e deve ser preservado.
- Se o arquivo existir sem marcadores, não sobrescreva. Acrescente os blocos gerenciados ao final e reporte as seções antigas que conflitam, para o usuário decidir.
- Não reordene nem reformate o que não mudou. Motivo: diffs pequenos são fáceis de revisar e não invalidam o cache sem necessidade.
- Duas execuções seguidas sem mudanças nas fontes não podem alterar nada na segunda.

## Encerramento

Responda em até 10 linhas: arquivos criados ou alterados, seções que mudaram, `TODO(verificar)` pendentes e conflitos encontrados.

## Notas de projeto

> ⚑ **DECISÃO PADRÃO (D17): roda inline e herda o modelo da sessão.** Sem `model:` e sem `context: fork` no frontmatter. **Motivo:** forçar outro modelo no meio da Sessão A (opus) faria a conversa inteira ser reprocessada sem cache, e as fontes desta skill são arquivos, não o histórico. **Alternativas não escolhidas:** `model: sonnet` (mais barato por token, mas o custo de reprocessar o contexto sem cache tende a anular a economia) e `context: fork` (isolaria a saída, mas há relatos de falha silenciosa de registro em algumas versões; teste no seu ambiente antes de adotar).
