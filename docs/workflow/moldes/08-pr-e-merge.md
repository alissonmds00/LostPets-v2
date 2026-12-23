# Molde 08 — PR e merge com commits semânticos

| | |
|---|---|
| **Como invocar** | Em uma **sessão nova** (`/clear`), rode `/model sonnet` e `/effort low` e cole o prompt abaixo. |
| **Sessão** | "Sessão D", curta. O merge só acontece depois da sua confirmação explícita. |
| **Modelo · esforço** | Principal: `sonnet` · `low`. `wf-release`: haiku · medium. |
| **Por quê** | Validar mensagens, montar o corpo do PR e acompanhar a CI são tarefas mecânicas, e os logs da CI ficam no subagent. A sessão principal só decide e pede a sua confirmação. |
| **Quando compactar** | Nunca é necessário. Depois do merge, rode `/clear`. |
| **Entradas** | `ESTADO.md`, `relatorio-gates.md`, `bugs.md`, a spec e os ADRs da feature. |
| **Saídas** | PR aberto e mergeado, tickets resolvidos, worktrees limpas, `ESTADO.md` concluído e, se necessário, `CLAUDE.md`/`README.md` sincronizados. |

## Variáveis

| Variável | O que preencher |
|---|---|
| `{{dir_feature}}` | Igual aos moldes anteriores |
| `{{branch_base}}` | Igual ao Molde 05 |
| `{{branch_integracao}}` | Igual ao Molde 05 |

> ⚑ **DECISÃO PADRÃO (D10): rebase merge, com squash como alternativa de segurança.** **Motivo:** preserva na `{{branch_base}}` um commit semântico por ticket e por correção, com histórico linear, `git bisect` útil e changelog gerável por ticket. **Alternativas não escolhidas:** squash merge (um commit por feature: reverter a feature inteira é trivial, mas a granularidade se perde; ele vira o padrão automaticamente se houver commits de merge na branch) e merge commit (preserva a topologia, mas polui o histórico).

> ⚑ **DECISÃO PADRÃO (D18): merge só com confirmação humana.** **Motivo:** o merge na branch base afeta todos e é caro de reverter, e é a única ação do workflow com esse perfil.

## Prompt

```text
Etapa 08: abrir o PR de {{branch_integracao}} para {{branch_base}} e fazer o merge. Estado: {{dir_feature}}/ESTADO.md.

1. Despache o wf-release para:
   a) confirmar que todos os commits de {{branch_base}}..{{branch_integracao}} seguem Conventional Commits e listar os commits de merge, se houver;
   b) confirmar que {{dir_feature}}/relatorio-gates.md está todo verde e que {{dir_feature}}/bugs.md não tem bugs abertos de severidade alta ou média;
   c) listar PRs abertos que tocam os mesmos arquivos desta branch, para evitar sobreposição;
   d) fazer o push e criar o PR com o corpo no formato abaixo;
   e) acompanhar a CI e devolver só o resultado e, em caso de falha, o trecho relevante do log.
   Se (a) encontrar commits fora do padrão e a branch ainda não estiver no remoto, peça a ele uma lista de reescrita sugerida e me mostre antes de reescrever qualquer coisa.
2. Se (b) ou a CI falharem, registre o problema em bugs.md e pare: o caminho é voltar ao Molde 07. Não corrija nada nesta etapa.
3. Com a CI verde, me mostre o título, o número do PR e a estratégia de merge (rebase, ou squash se houver commits de merge) e espere a minha confirmação explícita.
4. Depois que eu confirmar: gh pr merge <número> --rebase --delete-branch (ou --squash, com o título do PR no formato Conventional Commits).
5. Depois do merge: marque os tickets como resolvidos no tracker, rode "git worktree prune", marque a etapa 08 como concluída no ESTADO.md e, se a feature mudou comandos, stack ou decisões, rode a skill sincronizar-docs com {{dir_feature}}.
6. Responda em até 6 linhas.

CORPO DO PR
## Resumo
(2 a 4 linhas: o que muda para o usuário)
## Critérios de aceite
(CA-xx → teste que o comprova)
## Decisões
(links para os ADRs da feature)
## Como testar
(comandos e fluxo manual curto)
## Evidências
(link para relatorio-gates.md e capturas em qa/)
## Riscos e follow-ups
Refs: (tickets)
```
