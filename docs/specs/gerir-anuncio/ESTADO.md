# Estado da feature: Gerir anúncio

> Checkpoint do workflow. Toda sessão nova começa lendo este arquivo, e é ele que permite usar `/clear` entre etapas sem perder contexto.
> Mantenha até ~80 linhas e aponte para os artefatos em vez de copiar o conteúdo deles. Copiar conteúdo transforma o checkpoint em mais uma fonte de tokens e de divergência.

| Campo | Valor |
|---|---|
| Slug | `gerir-anuncio` |
| Pasta da feature | `docs/specs/gerir-anuncio` |
| Branch base | `main` |
| Branch de integração | `feat/gerir-anuncio` |
| Tracker | GitHub (`alissonmds00/LostPets-v2`) |
| Tem frontend | sim |

## Etapas

| # | Etapa | Status | Data | Observação |
|---|---|---|---|---|
| 01 | Descoberta | ☑ | 2026-12-30 | confirmada pelo usuário; CA-75 a CA-84, RF-AJ a RF-AL; 4 linhas no registro leve |
| 02 | Spec | ☑ | 2026-12-30 | issue 95; a partir daqui, os CAs valem como estão na spec; RNF-27 a RNF-30 |
| 03 | Protótipo e testes | ☑ | 2026-12-30 | protótipo (27 estados) aprovado, com 5 decisões aplicadas à spec e aos testes; 92 testes de integração e 3 fluxos E2E pendentes |
| 04 | Tickets | ☑ | 2026-12-30 | 10 tickets aprovados e publicados (issues 96 a 105); auditados, com 5 achados corrigidos nos tickets 01, 02, 03, 06 e 08 |
| 05 | Implementação | ☐ | | |
| 06 | Gates e testes | ☐ | | |
| 07 | Correção de bugs | ☐ | | |
| 08 | PR e merge | ☐ | | |

Legenda: ☐ pendente · ◐ em andamento · ☑ concluída · ⤳ pulada (registre o motivo)

## Artefatos

| Artefato | Caminho |
|---|---|
| Descoberta | `docs/specs/gerir-anuncio/descoberta.md` |
| Spec | [issue 95](https://github.com/alissonmds00/LostPets-v2/issues/95) |
| Tickets | issues 96 a 105, sub-issues da 95, com bloqueios nativos |
| Plano de testes | `docs/specs/gerir-anuncio/plano-de-testes.md` |
| Protótipo (código) | `apps/web/src/app/prototipo/gerir-anuncio/` |
| Protótipo (capturas) | `docs/specs/gerir-anuncio/prototipo/` |
| Relatório de gates | `docs/specs/gerir-anuncio/relatorio-gates.md` |
| Bugs | `docs/specs/gerir-anuncio/bugs.md` |
| ADRs desta feature | nenhum completo; 4 linhas no registro leve |
| PR | |

## Tickets (preenchido durante a etapa 05)

| Ticket | Complexidade | Status | Commit | Observação |
|---|---|---|---|---|
| #96 Esqueleto: encerrar pelo próprio anúncio | alta | ☐ | | livre |
| #97 "Meus anúncios" com estado e ações | alta | ☐ | | depois de #96 |
| #98 Recusar desfecho inválido e quem não pode encerrar | média | ☐ | | depois de #96 |
| #99 O banco recusa encerramento incoerente | média | ☐ | | depois de #96 |
| #100 "Ver mais" e falhas de "Meus anúncios" | média | ☐ | | depois de #97 |
| #101 Caminhos até "Meus anúncios" | média | ☐ | | depois de #97 |
| #102 Anúncio já encerrado: repetição e concorrência | alta | ☐ | | depois de #98 |
| #103 Falha ao encerrar e "Tentar de novo" | média | ☐ | | depois de #101, #102 |
| #104 "Meus anúncios" no teste de carga | média | ☐ | | depois de #99, #100 |
| #105 Retirar o protótipo | baixa | ☐ | | depois de #103, #104 |

## Pendências e decisões adiadas

- Ver a seção 11 do `descoberta.md`.
- Fora da spec, decidido pelo usuário em 2026-12-30 e incluído na #101: em um anúncio Em análise, salvar a edição ou sair sem salvar leva a "Meus anúncios", e não ao detalhe público, que responde "não está disponível". "Meus anúncios" não ganha aviso de alterações salvas.
- Ao implementar, seguir as regras da skill ponytail, inclusive nos prompts de `wf-implementador` e `wf-corretor`.

## Próximo passo

Em sessão nova (`/clear`), Molde `05`, começando pela #96. O planejamento está commitado em `feat/gerir-anuncio`, sem push.
