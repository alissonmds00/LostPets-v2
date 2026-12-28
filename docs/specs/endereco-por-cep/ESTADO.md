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
| 05 | Implementação | ☐ | | |
| 06 | Gates e testes | ☐ | | |
| 07 | Correção de bugs | ☐ | | |
| 08 | PR e merge | ☐ | | |

Legenda: ☐ pendente · ◐ em andamento · ☑ concluída · ⤳ pulada (registre o motivo)

## Artefatos

| Artefato | Caminho |
|---|---|
| Descoberta | `docs/specs/endereco-por-cep/descoberta.md` |
| Spec | [issue 69](https://github.com/alissonmds00/LostPets-v2/issues/69) |
| Tickets | issues [70](https://github.com/alissonmds00/LostPets-v2/issues/70) a [80](https://github.com/alissonmds00/LostPets-v2/issues/80), sub-issues da 69, com bloqueios nativos |
| Plano de testes | `docs/specs/endereco-por-cep/plano-de-testes.md` |
| Protótipo (código) | `apps/web/src/app/prototipo/localizacao/` (rota `/prototipo/localizacao`) |
| Protótipo (capturas) | `docs/specs/endereco-por-cep/prototipo/` |
| Relatório de gates | `docs/specs/endereco-por-cep/relatorio-gates.md` |
| Bugs | `docs/specs/endereco-por-cep/bugs.md` |
| ADRs desta feature | nenhum completo; 4 linhas no registro leve; nota no ADR-0001 |
| PR | |

## Tickets (preenchido durante a etapa 05)

| Ticket | Complexidade | Status | Commit | Observação |
|---|---|---|---|---|
| [70](https://github.com/alissonmds00/LostPets-v2/issues/70) Todo anúncio passa a ter origem do ponto | média | ☐ | | |
| [71](https://github.com/alissonmds00/LostPets-v2/issues/71) Tabela de CEP gerada do CNEFE e carregada por comando | alta | ☐ | | |
| [72](https://github.com/alissonmds00/LostPets-v2/issues/72) Esqueleto: consultar o CEP na tela | alta | ☐ | | |
| [73](https://github.com/alissonmds00/LostPets-v2/issues/73) Publicar e editar pelo CEP | alta | ☐ | | |
| [74](https://github.com/alissonmds00/LostPets-v2/issues/74) ViaCEP preenche rua e bairro | alta | ☐ | | |
| [75](https://github.com/alissonmds00/LostPets-v2/issues/75) "Não sei o CEP": publicar pela cidade | média | ☐ | | |
| [76](https://github.com/alissonmds00/LostPets-v2/issues/76) Limite de consultas de CEP por conta | média | ☐ | | |
| [77](https://github.com/alissonmds00/LostPets-v2/issues/77) Cidade sugerida pela localização do aparelho | alta | ☐ | | |
| [78](https://github.com/alissonmds00/LostPets-v2/issues/78) CEP fora dos registros, Noronha e edição sem trocar o local | média | ☐ | | |
| [79](https://github.com/alissonmds00/LostPets-v2/issues/79) Retirar o protótipo da localização | baixa | ☐ | | |
| [80](https://github.com/alissonmds00/LostPets-v2/issues/80) Conferir 30 CEPs no mapa | baixa | ☐ humano | | |

## Pendências e decisões adiadas

- Ver a seção 11 do `descoberta.md`.
- O CA-62 substitui no CA-43 da `publicar-pet` a parte de quem está longe ou nega a permissão: os testes do CA-43 mudam junto.
- Ao implementar, seguir as regras da skill ponytail (pedido do usuário em 2026-12-26), inclusive nos prompts de `wf-implementador` e `wf-corretor`.

## Próximo passo

Molde `05` (implementação), em sessão nova. Ordem pelos bloqueios: 70 → 71 → 72 → 73 → 74 → {75, 76} → 77 → 78 → 79; a 80 é humana, depois da 71.
