# Estado da feature: Moderação de fotos

> Checkpoint do workflow. Toda sessão nova começa lendo este arquivo, e é ele que permite usar `/clear` entre etapas sem perder contexto.
> Mantenha até ~80 linhas e aponte para os artefatos em vez de copiar o conteúdo deles. Copiar conteúdo transforma o checkpoint em mais uma fonte de tokens e de divergência.

| Campo | Valor |
|---|---|
| Slug | `moderacao-fotos` |
| Pasta da feature | `docs/specs/moderacao-fotos` |
| Branch base | `main` |
| Branch de integração | `feat/moderacao-fotos` (criada em 2027-01-01) |
| Tracker | GitHub (`alissonmds00/LostPets-v2`) |
| Tem frontend | sim |

## Etapas

| # | Etapa | Status | Data | Observação |
|---|---|---|---|---|
| 01 | Descoberta | ☑ | 2026-12-31 | confirmada pelo usuário; CA-94 a CA-109, RF-AS a RF-AX; 7 linhas no registro leve |
| 02 | Spec | ☑ | 2026-12-31 | issue 123; a partir daqui, os CAs valem como estão na spec; RNF-35 a RNF-38; mudam CA-11, CA-37, CA-47 e CA-53 |
| 03 | Protótipo e testes | ☑ | 2027-01-01 | protótipo (39 estados) aprovado, com as decisões aplicadas à spec, às telas e aos testes; 143 testes de integração e 4 fluxos E2E pendentes |
| 04 | Tickets | ☑ | 2027-01-01 | 15 tickets publicados como sub-issues da 123 (124 a 138), auditados pelo wf-auditor-tickets |
| 05 | Implementação | ☑ | 2027-01-01 | 15 tickets integrados; code-review e 4 commits `fix`; sobras em `bugs.md` |
| 06 | Gates e testes | ☑ | 2027-01-01 | G1 a G9 verdes em `1680169`; nenhum bug; relatório e capturas em `qa/` (19 MB); depois, texto da edição e E2E instável corrigidos, 106 E2E verdes |
| 07 | Correção de bugs | ⤳ | 2027-01-01 | pulada: a etapa 06 não abriu bug |
| 08 | PR e merge | ☑ | 2027-01-01 | PR 139, rebase, com a CI verde; tickets fechados |

Legenda: ☐ pendente · ◐ em andamento · ☑ concluída · ⤳ pulada (registre o motivo)

## Artefatos

| Artefato | Caminho |
|---|---|
| Descoberta | `docs/specs/moderacao-fotos/descoberta.md` |
| Spec | [issue 123](https://github.com/alissonmds00/LostPets-v2/issues/123) |
| Tickets | [124](https://github.com/alissonmds00/LostPets-v2/issues/124) a [138](https://github.com/alissonmds00/LostPets-v2/issues/138), sub-issues da 123 |
| Plano de testes | `docs/specs/moderacao-fotos/plano-de-testes.md` |
| Protótipo (código) | retirado no ticket 138 (`dfb3166`) |
| Protótipo (capturas) | `docs/specs/moderacao-fotos/prototipo/` |
| Relatório de gates | `docs/specs/moderacao-fotos/relatorio-gates.md` |
| Bugs | `docs/specs/moderacao-fotos/bugs.md` |
| ADRs desta feature | nenhum completo; 7 linhas no registro leve |
| PR | [139](https://github.com/alissonmds00/LostPets-v2/pull/139) |

## Tickets (preenchido durante a etapa 05)

| Ticket | Complexidade | Status | Commit | Observação |
|---|---|---|---|---|
| [124](https://github.com/alissonmds00/LostPets-v2/issues/124) 01. Esqueleto: a foto publicada é verificada pela fila | alta | ☑ | 829d066 | sem bloqueio |
| [125](https://github.com/alissonmds00/LostPets-v2/issues/125) 02. Tela de espera depois de publicar | média | ☑ | 3adb84b | sem bloqueio |
| [126](https://github.com/alissonmds00/LostPets-v2/issues/126) 03. O anúncio nasce Em análise e entra no ar quando as fotos passam | alta | ☑ | 698b7df | bloqueado por 124, 125 |
| [127](https://github.com/alissonmds00/LostPets-v2/issues/127) 04. Foto coberta na lista, no detalhe e na prévia do link | alta | ☑ | 236c4bb | bloqueado por 126 |
| [128](https://github.com/alissonmds00/LostPets-v2/issues/128) 05. Editar com foto nova e o texto único de Em análise | alta | ☑ | 1b186de | bloqueado por 126 |
| [129](https://github.com/alissonmds00/LostPets-v2/issues/129) 06. Novas tentativas, reconciliação e Redis fora do ar | alta | ☑ | 0624d2c | bloqueado por 126 |
| [130](https://github.com/alissonmds00/LostPets-v2/issues/130) 07. Fila do administrador | alta | ☑ | 0aaa42e | bloqueado por 127, 129 |
| [131](https://github.com/alissonmds00/LostPets-v2/issues/131) 08. Quantidade no menu, "Ver mais" e falhas da fila | média | ☑ | 489c8de | bloqueado por 128, 130 |
| [132](https://github.com/alissonmds00/LostPets-v2/issues/132) 09. Liberar um anúncio | alta | ☑ | a9a1f92 | bloqueado por 131 |
| [133](https://github.com/alissonmds00/LostPets-v2/issues/133) 10. Suspender um anúncio | média | ☑ | 55e6d21 | bloqueado por 132 |
| [134](https://github.com/alissonmds00/LostPets-v2/issues/134) 11. Decisões simultâneas ou que falham | alta | ☑ | 632bcf1 | bloqueado por 133 |
| [135](https://github.com/alissonmds00/LostPets-v2/issues/135) 12. Resultado repetido ou atrasado não muda nada | média | ☑ | 7c57879 | bloqueado por 129, 133 |
| [136](https://github.com/alissonmds00/LostPets-v2/issues/136) 13. Versão nova dos termos | média | ☑ | 4e610d6 | bloqueado por 132 |
| [137](https://github.com/alissonmds00/LostPets-v2/issues/137) 14. Fila do administrador no teste de carga | média | ☑ | 2ebe977 | bloqueado por 131 |
| [138](https://github.com/alissonmds00/LostPets-v2/issues/138) 15. Retirar o protótipo | baixa | ☑ | dfb3166 | bloqueado por 134, 135, 136, 137 |

## Pendências e decisões adiadas

- Ver a seção 11 do `descoberta.md`.
- Texto novo para aprovar: Conferir ("depois que conferirmos as fotos") e a decisão sem confirmação.
- `.env` local: a etapa 06 acrescentou as 11 variáveis que faltavam, com os valores do exemplo (`OPENAI_API_KEY` fictícia).
- Testes instáveis de `bugs.md`: CA-45 e CA-60 seguem sem correção; passaram na etapa 06.
- Do G8, sem bug: foto retida ou sem resultado mostra "Cobrir" desmarcada (a spec diz "sem a marcação"); igual ao protótipo e lido como "não marcada".
- Não verificado: leitor de tela real, aparelho físico, outros navegadores, contraste automático, RNF-37, OpenAI e Google reais.
- Ao implementar, seguir as regras da skill ponytail, inclusive nos prompts de `wf-implementador` e `wf-corretor`.

## Próximo passo

Feature concluída. Próxima: ver `docs/produto/roadmap.md`.
