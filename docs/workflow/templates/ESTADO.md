# Estado da feature: {{nome_da_feature}}

> Checkpoint do workflow. Toda sessão nova começa lendo este arquivo, e é ele que permite usar `/clear` entre etapas sem perder contexto.
> Mantenha até ~80 linhas e aponte para os artefatos em vez de copiar o conteúdo deles. Copiar conteúdo transforma o checkpoint em mais uma fonte de tokens e de divergência.

| Campo | Valor |
|---|---|
| Slug | `{{slug_da_feature}}` |
| Pasta da feature | `{{dir_feature}}` |
| Branch base | `{{branch_base}}` |
| Branch de integração | `{{branch_integracao}}` |
| Tracker | local (`.scratch/{{slug_da_feature}}/`) · GitHub · outro |
| Tem frontend | sim · não |

## Etapas

| # | Etapa | Status | Data | Observação |
|---|---|---|---|---|
| 01 | Descoberta | ☐ | | |
| 02 | Spec | ☐ | | |
| 03 | Protótipo e testes | ☐ | | |
| 04 | Tickets | ☐ | | |
| 05 | Implementação | ☐ | | |
| 06 | Gates e testes | ☐ | | |
| 07 | Correção de bugs | ☐ | | |
| 08 | PR e merge | ☐ | | |

Legenda: ☐ pendente · ◐ em andamento · ☑ concluída · ⤳ pulada (registre o motivo)

## Artefatos

| Artefato | Caminho |
|---|---|
| Descoberta | `{{dir_feature}}/descoberta.md` |
| Spec | |
| Tickets | |
| Plano de testes | `{{dir_feature}}/plano-de-testes.md` |
| Protótipo (código) | |
| Protótipo (capturas) | `{{dir_feature}}/prototipo/` |
| Relatório de gates | `{{dir_feature}}/relatorio-gates.md` |
| Bugs | `{{dir_feature}}/bugs.md` |
| ADRs desta feature | |
| PR | |

## Tickets (preenchido durante a etapa 05)

| Ticket | Complexidade | Status | Commit | Observação |
|---|---|---|---|---|

## Pendências e decisões adiadas

-

## Próximo passo

Molde `__`:
