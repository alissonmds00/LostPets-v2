# Estado da feature: Contato e auditoria

> Checkpoint do workflow. Toda sessão nova começa lendo este arquivo, e é ele que permite usar `/clear` entre etapas sem perder contexto.
> Mantenha até ~80 linhas e aponte para os artefatos em vez de copiar o conteúdo deles. Copiar conteúdo transforma o checkpoint em mais uma fonte de tokens e de divergência.

| Campo | Valor |
|---|---|
| Slug | `contato-auditoria` |
| Pasta da feature | `docs/specs/contato-auditoria` |
| Branch base | `main` |
| Branch de integração | `feat/contato-auditoria` (mergeada e apagada) |
| Tracker | GitHub (`alissonmds00/LostPets-v2`) |
| Tem frontend | sim |

## Etapas

| # | Etapa | Status | Data | Observação |
|---|---|---|---|---|
| 01 | Descoberta | ☑ | 2026-12-31 | confirmada pelo usuário; CA-85 a CA-93, RF-AM a RF-AR; 6 linhas no registro leve |
| 02 | Spec | ☑ | 2026-12-31 | issue 108; a partir daqui, os CAs valem como estão na spec; RNF-31 a RNF-34 |
| 03 | Protótipo e testes | ☑ | 2026-12-31 | protótipo (35 estados) aprovado, com 9 decisões aplicadas à spec, às telas e aos testes; 97 testes de integração e 3 fluxos E2E pendentes |
| 04 | Tickets | ☑ | 2026-12-31 | 12 tickets publicados como sub-issues da 108 (109 a 120), auditados pelo wf-auditor-tickets |
| 05 | Implementação | ☑ | 2026-12-31 | 12 tickets e os achados do code-review; sobras em `bugs.md` |
| 06 | Gates e testes | ☑ | 2026-12-31 | verdes; ver `relatorio-gates.md` |
| 07 | Correção de bugs | ⤳ | | sem bug depois dos gates |
| 08 | PR e merge | ☑ | 2026-12-31 | PR 121, rebase; tickets fechados |

Legenda: ☐ pendente · ◐ em andamento · ☑ concluída · ⤳ pulada (registre o motivo)

## Artefatos

| Artefato | Caminho |
|---|---|
| Descoberta | `docs/specs/contato-auditoria/descoberta.md` |
| Spec | [issue 108](https://github.com/alissonmds00/LostPets-v2/issues/108) |
| Tickets | [109](https://github.com/alissonmds00/LostPets-v2/issues/109) a [120](https://github.com/alissonmds00/LostPets-v2/issues/120), sub-issues da 108 |
| Plano de testes | `docs/specs/contato-auditoria/plano-de-testes.md` |
| Protótipo (código) | retirado no ticket 120 |
| Protótipo (capturas) | `docs/specs/contato-auditoria/prototipo/` |
| Relatório de gates | `docs/specs/contato-auditoria/relatorio-gates.md` |
| Bugs | `docs/specs/contato-auditoria/bugs.md` |
| ADRs desta feature | nenhum completo; 6 linhas no registro leve |
| PR | [121](https://github.com/alissonmds00/LostPets-v2/pull/121) |

## Tickets (preenchido durante a etapa 05)

| Ticket | Complexidade | Status | Commit | Observação |
|---|---|---|---|---|
| [109](https://github.com/alissonmds00/LostPets-v2/issues/109) 01. Esqueleto: ver o contato e abrir o WhatsApp | alta | ☑ | cb8e638 | sem bloqueio |
| [110](https://github.com/alissonmds00/LostPets-v2/issues/110) 02. Recusar quem não pode pedir o contato | média | ☑ | 2d7aa93 | bloqueado por 109 |
| [111](https://github.com/alissonmds00/LostPets-v2/issues/111) 03. Limite de pedidos de contato | alta | ☑ | 5d3a745 | bloqueado por 110 |
| [112](https://github.com/alissonmds00/LostPets-v2/issues/112) 04. "Rever contato" sem gastar o limite | média | ☑ | bb59d01 | bloqueado por 111 |
| [113](https://github.com/alissonmds00/LostPets-v2/issues/113) 05. Página "Quem pediu o contato" | alta | ☑ | 9471771 | bloqueado por 109 |
| [114](https://github.com/alissonmds00/LostPets-v2/issues/114) 06. "Ver mais" e falhas de "Quem pediu o contato" | média | ☑ | caea7c1 | bloqueado por 113 |
| [115](https://github.com/alissonmds00/LostPets-v2/issues/115) 07. Quantidade de pedidos em cada anúncio | média | ☑ | 8857e63 | bloqueado por 113 |
| [116](https://github.com/alissonmds00/LostPets-v2/issues/116) 08. Repetição, falha e "Tentar de novo" ao pedir o contato | média | ☑ | 22fb41c | bloqueado por 112 |
| [117](https://github.com/alissonmds00/LostPets-v2/issues/117) 09. Versão nova dos termos e textos que mudam | média | ☑ | f05706e | bloqueado por 115, 116 |
| [118](https://github.com/alissonmds00/LostPets-v2/issues/118) 10. Contatos dos exemplos com DDD 00 | baixa | ☑ | 2b99cef | bloqueado por 109 |
| [119](https://github.com/alissonmds00/LostPets-v2/issues/119) 11. Pedido de contato e "Quem pediu" no teste de carga | média | ☑ | 78b1edb | bloqueado por 114, 116 |
| [120](https://github.com/alissonmds00/LostPets-v2/issues/120) 12. Retirar o protótipo | baixa | ☑ | e25a27c | bloqueado por 117, 118, 119 |

## Pendências e decisões adiadas

- Ver a seção 11 do `descoberta.md`.
- Para os tickets: mudanças em testes e apoios existentes na seção "Testes existentes que mudam" do plano; `formatarWhatsapp` recusa o DDD 00 e `useVerMais` anuncia sempre "anúncios".
- Decidido em 2026-12-31: os termos novos informam a consulta ao ViaCEP (ticket 117). A frase não está no protótipo.
- Ao implementar, seguir as regras da skill ponytail, inclusive nos prompts de `wf-implementador` e `wf-corretor`.

## Próximo passo

Feature encerrada. As sobras estão em `bugs.md`.
