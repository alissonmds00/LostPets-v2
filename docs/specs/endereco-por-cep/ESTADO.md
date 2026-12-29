# Estado da feature: Endereço por CEP

> Checkpoint do workflow. Toda sessão nova começa lendo este arquivo, e é ele que permite usar `/clear` entre etapas sem perder contexto.
> Mantenha até ~80 linhas e aponte para os artefatos em vez de copiar o conteúdo deles. Copiar conteúdo transforma o checkpoint em mais uma fonte de tokens e de divergência.

| Campo | Valor |
|---|---|
| Slug | `endereco-por-cep` |
| Pasta da feature | `docs/specs/endereco-por-cep` |
| Branch base | `main` |
| Branch de integração | `feat/endereco-por-cep` |
| Tracker | GitHub (`alissonmds00/LostPets-v2`) |
| Tem frontend | sim |

## Etapas

| # | Etapa | Status | Data | Observação |
|---|---|---|---|---|
| 01 | Descoberta | ☑ | 2026-12-26 | confirmada pelo usuário; CA-54 a CA-63, RF-Z a RF-AE; 4 linhas no registro leve |
| 02 | Spec | ☑ | 2026-12-26 | issue 69; a partir daqui, os CAs valem como estão na spec |
| 03 | Protótipo e testes | ☑ | 2026-12-26 | protótipo (26 estados) e 4 respostas aprovados pelo usuário; spec atualizada; 88 testes de integração, 16 unitários e 3 fluxos E2E pendentes |
| 04 | Tickets | ☑ | 2026-12-26 | 11 tickets (issues 70 a 80), aprovados pelo usuário e auditados (8 correções); o ticket N é a issue N + 69 |
| 05 | Implementação | ☑ | 2026-12-28 | tickets 70 a 79 integrados; uma rodada de code review, BUG-01 a BUG-06 corrigidos |
| 06 | Gates e testes | ☑ | 2026-12-28 | G1 a G9 verdes em 4f55e0d; BUG-12 a BUG-14 (baixa) abertos |
| 07 | Correção de bugs | ☑ | 2026-12-29 | BUG-12 a BUG-15 corrigidos em 3 rodadas; gates completos verdes em 8949d76 e navegador confirmado |
| 08 | PR e merge | ☑ | 2026-12-29 | PR 81 mesclado por rebase com a CI verde; tickets 70 a 79 fechados |

Legenda: ☐ pendente · ◐ em andamento · ☑ concluída · ⤳ pulada (registre o motivo)

## Artefatos

| Artefato | Caminho |
|---|---|
| Descoberta | `docs/specs/endereco-por-cep/descoberta.md` |
| Spec | [issue 69](https://github.com/alissonmds00/LostPets-v2/issues/69) |
| Tickets | issues [70](https://github.com/alissonmds00/LostPets-v2/issues/70) a [80](https://github.com/alissonmds00/LostPets-v2/issues/80), sub-issues da 69, com bloqueios nativos |
| Plano de testes | `docs/specs/endereco-por-cep/plano-de-testes.md` |
| Protótipo (código) | retirado no ticket 79 (ea2d649); ficam as capturas |
| Protótipo (capturas) | `docs/specs/endereco-por-cep/prototipo/` |
| Relatório de gates | `docs/specs/endereco-por-cep/relatorio-gates.md` |
| Bugs | `docs/specs/endereco-por-cep/bugs.md` |
| ADRs desta feature | nenhum completo; 4 linhas no registro leve; nota no ADR-0001 |
| PR | [81](https://github.com/alissonmds00/LostPets-v2/pull/81) |

## Tickets (preenchido durante a etapa 05)

| Ticket | Complexidade | Status | Commit | Observação |
|---|---|---|---|---|
| [70](https://github.com/alissonmds00/LostPets-v2/issues/70) Todo anúncio passa a ter origem do ponto | média | ☑ | 9763357 | pilha de dev precisa aplicar a migration 0009 |
| [71](https://github.com/alissonmds00/LostPets-v2/issues/71) Tabela de CEP gerada do CNEFE e carregada por comando | alta | ☑ | 236bbe6 | amostra 40020460; riscos para a 80: CEP geral longe do lugar |
| [72](https://github.com/alissonmds00/LostPets-v2/issues/72) Esqueleto: consultar o CEP na tela | alta | ☑ | 4dc19b8 | guardas injetadas em `localizacao` (exigir-conta) |
| [73](https://github.com/alissonmds00/LostPets-v2/issues/73) Publicar e editar pelo CEP | alta | ☑ | 8ac58e9 | recusado, o CEP volta vazio (protótipo: preenchido) |
| [74](https://github.com/alissonmds00/LostPets-v2/issues/74) ViaCEP preenche rua e bairro | alta | ☑ | 9ef057c | `.env` local precisa de `VIACEP_URL` |
| [75](https://github.com/alissonmds00/LostPets-v2/issues/75) "Não sei o CEP": publicar pela cidade | média | ☑ | a20dc77 | cidade sem centro (Boa Esperança do Norte) dá 400 |
| [76](https://github.com/alissonmds00/LostPets-v2/issues/76) Limite de consultas de CEP por conta | média | ☑ | 64e3378 | `.env` local precisa de `CEP_LIMITE` e `CEP_PERIODO_EM_MINUTOS` |
| [77](https://github.com/alissonmds00/LostPets-v2/issues/77) Cidade sugerida pela localização do aparelho | alta | ☑ | 1b0b3f4 | RNF-20 anotado na issue |
| [78](https://github.com/alissonmds00/LostPets-v2/issues/78) CEP fora dos registros, Noronha e edição sem trocar o local | média | ☑ | 4916e37 | E2E não rodado (mudança só na API) |
| [79](https://github.com/alissonmds00/LostPets-v2/issues/79) Retirar o protótipo da localização | baixa | ☑ | ea2d649 | |
| [80](https://github.com/alissonmds00/LostPets-v2/issues/80) Conferir 30 CEPs no mapa | baixa | ☐ humano | | |

## Pendências e decisões adiadas

- Ver a seção 11 do `descoberta.md`.
- BUG-12 a BUG-15 corrigidos; BUG-13 a 15 sem teste de regressão (fora dos fluxos críticos).
- Gates rodados em clone com portas trocadas (a pilha `lost-pets` ocupava as do projeto) e Node 24.24.0.
- `.env` local: `VIACEP_URL`, `CEP_LIMITE` e `CEP_PERIODO_EM_MINUTOS`; aplicar as migrations 0009 a 0011.
- BUG-07 a BUG-11 adiados em `bugs.md`.
- O CA-62 substitui no CA-43 da `publicar-pet` a parte de quem está longe ou nega a permissão: os testes do CA-43 mudam junto.
- Ao implementar, seguir as regras da skill ponytail (pedido do usuário em 2026-12-26), inclusive nos prompts de `wf-implementador` e `wf-corretor`.

## Próximo passo

Feature entregue. Falta o ticket 80 (humano); a spec (issue 69) segue aberta até ele.
