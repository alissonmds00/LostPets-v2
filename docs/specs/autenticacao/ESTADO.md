# Estado da feature: Autenticação

> Checkpoint do workflow. Toda sessão nova começa lendo este arquivo, e é ele que permite usar `/clear` entre etapas sem perder contexto.
> Mantenha até ~80 linhas e aponte para os artefatos em vez de copiar o conteúdo deles. Copiar conteúdo transforma o checkpoint em mais uma fonte de tokens e de divergência.

| Campo | Valor |
|---|---|
| Slug | `autenticacao` |
| Pasta da feature | `docs/specs/autenticacao` |
| Branch base | `main` |
| Branch de integração | `feat/autenticacao` |
| Tracker | GitHub (`alissonmds00/LostPets-v2`) |
| Tem frontend | sim |

## Etapas

| # | Etapa | Status | Data | Observação |
|---|---|---|---|---|
| 01 | Descoberta | ☑ | 2026-12-23 | confirmada pelo usuário |
| 02 | Spec | ☑ | 2026-12-23 | issue 27; a partir daqui, os CAs valem como estão na spec (CA-20 a CA-36, sem repetir os da `listagem-publica`) |
| 03 | Protótipo e testes | ☑ | 2026-12-24 | protótipo e 10 decisões aprovados pelo usuário; spec atualizada; 163 testes de integração, 11 unitários e 4 fluxos E2E pendentes |
| 04 | Tickets | ☐ | | |
| 05 | Implementação | ☐ | | |
| 06 | Gates e testes | ☐ | | |
| 07 | Correção de bugs | ☐ | | |
| 08 | PR e merge | ☐ | | |

Legenda: ☐ pendente · ◐ em andamento · ☑ concluída · ⤳ pulada (registre o motivo)

## Artefatos

| Artefato | Caminho |
|---|---|
| Descoberta | `docs/specs/autenticacao/descoberta.md` |
| Spec | [issue 27](https://github.com/alissonmds00/LostPets-v2/issues/27) |
| Tickets | |
| Plano de testes | `docs/specs/autenticacao/plano-de-testes.md` |
| Protótipo (código) | `apps/web/src/prototype/autenticacao/`, rotas em `apps/web/src/app/prototipo/` |
| Protótipo (capturas) | `docs/specs/autenticacao/prototipo/` |
| Relatório de gates | `docs/specs/autenticacao/relatorio-gates.md` |
| Bugs | `docs/specs/autenticacao/bugs.md` |
| ADRs desta feature | nenhum completo; 10 linhas no registro leve e uma ressalva no ADR-0004 |
| PR | |

## Tickets (preenchido durante a etapa 05)

| Ticket | Complexidade | Status | Commit | Observação |
|---|---|---|---|---|

## Pendências e decisões adiadas

- Ver a seção 11 do `descoberta.md`.
- A `deploy-producao` foi adiada: o sistema roda só localmente, e o acesso restrito (RF-07) foi para ela.

## Próximo passo

Molde `04` (tickets), na mesma sessão.
