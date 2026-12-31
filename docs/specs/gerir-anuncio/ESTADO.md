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
| 05 | Implementação | ☑ | 2026-12-30 | 10 tickets integrados; code review sem bug de autorização, concorrência ou vazamento; 5 achados corrigidos; suítes completas ficam para a 06 |
| 06 | Gates e testes | ☑ | 2026-12-31 | G1 a G9 verdes em f9c000a; 1 bug novo (BUG-03, baixo) |
| 07 | Correção de bugs | ☑ | 2026-12-31 | 1 rodada: BUG-02 (d5f823c) e BUG-03 (085ee81) corrigidos; BUG-01 aceito no CA-84; gates completos verdes |
| 08 | PR e merge | ☑ | 2026-12-31 | PR 106, rebase merge; issues 95 a 105 fechadas |

Legenda: ☐ pendente · ◐ em andamento · ☑ concluída · ⤳ pulada (registre o motivo)

## Artefatos

| Artefato | Caminho |
|---|---|
| Descoberta | `docs/specs/gerir-anuncio/descoberta.md` |
| Spec | [issue 95](https://github.com/alissonmds00/LostPets-v2/issues/95) |
| Tickets | issues 96 a 105, sub-issues da 95, com bloqueios nativos |
| Plano de testes | `docs/specs/gerir-anuncio/plano-de-testes.md` |
| Protótipo (código) | retirado no ticket 105 |
| Protótipo (capturas) | `docs/specs/gerir-anuncio/prototipo/` |
| Relatório de gates | `docs/specs/gerir-anuncio/relatorio-gates.md` |
| Bugs | `docs/specs/gerir-anuncio/bugs.md` (nenhum aberto) |
| ADRs desta feature | nenhum completo; 4 linhas no registro leve |
| PR | [106](https://github.com/alissonmds00/LostPets-v2/pull/106) |

## Tickets (preenchido durante a etapa 05)

| Ticket | Complexidade | Status | Commit | Observação |
|---|---|---|---|---|
| #96 Esqueleto: encerrar pelo próprio anúncio | alta | ☑ | f5281c3 | suíte 681 verdes; a falha ao gravar segue provisória até o #103 |
| #97 "Meus anúncios" com estado e ações | alta | ☑ | d4ecafa | suíte 688 verdes antes do rebase; CA-60 instável |
| #98 Recusar desfecho inválido e quem não pode encerrar | média | ☑ | cea11b1 | rebaseado sobre o #101, typecheck verde; suíte inteira e E2E não rodados neste ticket |
| #99 O banco recusa encerramento incoerente | média | ☑ | a111862 | suíte 703 verdes; CA-60 estourou 30 s e passou isolado; banco de dev não migrado |
| #100 "Ver mais" e falhas de "Meus anúncios" | média | ☑ | 98d5025 | integração afetada 154/154; `ver-mais.tsx` passou a servir também a lista pública; estouro de 30 s no CA-15 do seed, verde isolado |
| #101 Caminhos até "Meus anúncios" | média | ☑ | 63e1c84 | E2E 87 verdes e 4 pendentes; recusa com o formulário aberto não conferida no navegador |
| #102 Anúncio já encerrado: repetição e concorrência | alta | ☑ | 7f14188 | integração 742 verdes; sobra: segunda leitura na página do já Encerrado, a trocar pelo `pick` de `paraEncerrar` depois do #100 |
| #103 Falha ao encerrar e "Tentar de novo" | média | ☑ | 18f1972 | os 3 fluxos E2E verdes em 390 e 1440; achado fora do escopo: nome, senha e aceite tratam `sem_confirmacao` como falha certa |
| #104 "Meus anúncios" no teste de carga | média | ☑ | b167014 | "Meus anúncios" p95 19,1 ms com 10 mil (i5-14600K, 16 GB, Windows 11); anotado na issue 104 |
| #105 Retirar o protótipo | baixa | ☑ | 0498718 | protótipo retirado; capturas mantidas |

## Pendências e decisões adiadas

- Ver a seção 11 do `descoberta.md`.
- Fora da spec, decidido pelo usuário em 2026-12-30 e incluído na #101: em um anúncio Em análise, salvar a edição ou sair sem salvar leva a "Meus anúncios", e não ao detalhe público, que responde "não está disponível". "Meus anúncios" não ganha aviso de alterações salvas.
- Ao implementar, seguir as regras da skill ponytail, inclusive nos prompts de `wf-implementador` e `wf-corretor`.
- O banco de desenvolvimento (5433) recebeu a subida desta branch no G7, em 2026-12-31.
- Não reproduzido, fora do escopo: recusa dos termos e saída de todos os aparelhos podem tratar a falha como certa, como no BUG-02.
- Com a API fora, o cabeçalho mostra "Entrar" a quem tem sessão (visto no QA, anterior à feature).
- Instáveis por tempo na integração: CA-60 (`carga-de-ceps`) e CA-15 (seed), verdes isolados.
- Ambiente dos subagents e E2E com portas próprias: `.wf/guia-implementador.md` e `.wf/e2e-isolado.sh` (fora do git).

## Próximo passo

Feature concluída. A próxima é a seguinte do roadmap, em sessão nova (Molde `01`).
