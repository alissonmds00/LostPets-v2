# Estado da feature: Busca por raio

> Checkpoint do workflow. Toda sessão nova começa lendo este arquivo, e é ele que permite usar `/clear` entre etapas sem perder contexto.
> Mantenha até ~80 linhas e aponte para os artefatos em vez de copiar o conteúdo deles. Copiar conteúdo transforma o checkpoint em mais uma fonte de tokens e de divergência.

| Campo | Valor |
|---|---|
| Slug | `busca-por-raio` |
| Pasta da feature | `docs/specs/busca-por-raio` |
| Branch base | `main` |
| Branch de integração | `feat/busca-por-raio` |
| Tracker | GitHub (`alissonmds00/LostPets-v2`) |
| Tem frontend | sim |

## Etapas

| # | Etapa | Status | Data | Observação |
|---|---|---|---|---|
| 01 | Descoberta | ☑ | 2026-12-29 | confirmada pelo usuário; CA-64 a CA-74, RF-AF a RF-AI; 5 linhas no registro leve |
| 02 | Spec | ☑ | 2026-12-29 | issue 83; a partir daqui, os CAs valem como estão na spec; RNF-23 a RNF-26 |
| 03 | Protótipo e testes | ☑ | 2026-12-29 | protótipo (27 estados) aprovado, com 7 decisões aplicadas à spec e aos testes; 79 testes de integração, 16 unitários e 3 fluxos E2E pendentes |
| 04 | Tickets | ☑ | 2026-12-29 | 9 tickets (84 a 92), sub-issues da 83, com bloqueios nativos; auditados |
| 05 | Implementação | ◐ | 2026-12-29 | |
| 06 | Gates e testes | ☐ | | |
| 07 | Correção de bugs | ☐ | | |
| 08 | PR e merge | ☐ | | |

Legenda: ☐ pendente · ◐ em andamento · ☑ concluída · ⤳ pulada (registre o motivo)

## Artefatos

| Artefato | Caminho |
|---|---|
| Descoberta | `docs/specs/busca-por-raio/descoberta.md` |
| Spec | [issue 83](https://github.com/alissonmds00/LostPets-v2/issues/83) |
| Tickets | issues [84](https://github.com/alissonmds00/LostPets-v2/issues/84) a [92](https://github.com/alissonmds00/LostPets-v2/issues/92) |
| Plano de testes | `docs/specs/busca-por-raio/plano-de-testes.md` |
| Protótipo (código) | `apps/web/src/app/prototipo/busca/` |
| Protótipo (capturas) | `docs/specs/busca-por-raio/prototipo/` |
| Relatório de gates | `docs/specs/busca-por-raio/relatorio-gates.md` |
| Bugs | `docs/specs/busca-por-raio/bugs.md` |
| ADRs desta feature | nenhum completo; 5 linhas no registro leve |
| PR | |

## Tickets (preenchido durante a etapa 05)

| Ticket | Complexidade | Status | Commit | Observação |
|---|---|---|---|---|
| [84](https://github.com/alissonmds00/LostPets-v2/issues/84) Esqueleto: "Perto de mim" filtra a lista em 10 km | alta | ☑ | da7f491 | bloqueia todos |
| [85](https://github.com/alissonmds00/LostPets-v2/issues/85) Índice espacial e teste de carga da busca por raio | média | ☑ | 599a7e3 | p95 (10 mil): 2 km 17,9 ms; 50 km 84,1 ms; geral 64,6 ms. Falta comentar na issue |
| [86](https://github.com/alissonmds00/LostPets-v2/issues/86) Distância na lista e no detalhe | alta | ☑ | 6c10808 | depois da 84 |
| [87](https://github.com/alissonmds00/LostPets-v2/issues/87) Trocar o raio, combinar com o tipo e limpar | alta | ☑ | 3ab2e64 | depois da 84 |
| [88](https://github.com/alissonmds00/LostPets-v2/issues/88) Informar um CEP sem conta | alta | ☑ | 50f4a4a | depois da 87 |
| [89](https://github.com/alissonmds00/LostPets-v2/issues/89) Link sem local, raio inválido e ponto recusado | média | ☑ | ceef429 | depois da 86 e da 88; ativa o fluxo 1 |
| [90](https://github.com/alissonmds00/LostPets-v2/issues/90) Raio sem anúncios e "Ver o Brasil todo" | média | ☑ | 3447719 | depois da 89; ativa o fluxo 3 |
| [91](https://github.com/alissonmds00/LostPets-v2/issues/91) Quando a localização do aparelho falha | média | ☑ | 0a1aed5 | depois da 89; ativa o fluxo 2 |
| [92](https://github.com/alissonmds00/LostPets-v2/issues/92) Retirar o protótipo da busca | baixa | ☐ | | depois da 85, da 90 e da 91 |

## Pendências e decisões adiadas

- Ver a seção 11 do `descoberta.md`.
- Paralelo: 85, 86 e 87; depois 90 e 91. Os tickets 84, 86, 87, 88 e 89 podem passar da meta de tamanho (aceito: dividir criaria tickets só de API ou só de tela).
- Os arquivos do planejamento (documentos, protótipo e testes pendentes) ainda não foram commitados: precisam entrar em `feat/busca-por-raio` antes do Molde 05, porque as worktrees partem dela.
- O CA-71 substitui a regra da `endereco-por-cep` de que as leituras públicas não mostram a origem do ponto (só `cidade` fica visível).
- Termos: o texto não cita a distância; revisar em `conta-e-privacidade`, porque versão nova exige novo aceite.
- Ao implementar, seguir as regras da skill ponytail, inclusive nos prompts de `wf-implementador` e `wf-corretor`.

## Próximo passo

Commitar o planejamento em `feat/busca-por-raio` e seguir para o Molde `05` (implementação), em sessão nova. O E2E desta feature ainda não rodou: as portas são as da pilha de desenvolvimento.
