# Estado da feature: Publicação de anúncio

> Checkpoint do workflow. Toda sessão nova começa lendo este arquivo, e é ele que permite usar `/clear` entre etapas sem perder contexto.
> Mantenha até ~80 linhas e aponte para os artefatos em vez de copiar o conteúdo deles. Copiar conteúdo transforma o checkpoint em mais uma fonte de tokens e de divergência.

| Campo | Valor |
|---|---|
| Slug | `publicar-pet` |
| Pasta da feature | `docs/specs/publicar-pet` |
| Branch base | `main` |
| Branch de integração | `feat/publicar-pet` |
| Tracker | GitHub (`alissonmds00/LostPets-v2`) |
| Tem frontend | sim |

## Etapas

| # | Etapa | Status | Data | Observação |
|---|---|---|---|---|
| 01 | Descoberta | ☑ | 2026-12-25 | confirmada pelo usuário; CA-37 a CA-53, RF-P a RF-Y |
| 02 | Spec | ☑ | 2026-12-25 | issue 48; a partir daqui, os CAs valem como estão na spec |
| 03 | Protótipo e testes | ☑ | 2026-12-25 | protótipo e 10 decisões aprovados pelo usuário; spec atualizada; 198 testes de integração, 25 unitários e 5 fluxos E2E pendentes |
| 04 | Tickets | ☑ | 2026-12-25 | 18 tickets (issues 49 a 66), aprovados pelo usuário e auditados; o ticket N é a issue N + 48 |
| 05 | Implementação | ◐ | 2026-12-25 | |
| 06 | Gates e testes | ☐ | | |
| 07 | Correção de bugs | ☐ | | |
| 08 | PR e merge | ☐ | | |

Legenda: ☐ pendente · ◐ em andamento · ☑ concluída · ⤳ pulada (registre o motivo)

## Artefatos

| Artefato | Caminho |
|---|---|
| Descoberta | `docs/specs/publicar-pet/descoberta.md` |
| Spec | [issue 48](https://github.com/alissonmds00/LostPets-v2/issues/48) |
| Tickets | issues [49](https://github.com/alissonmds00/LostPets-v2/issues/49) a [66](https://github.com/alissonmds00/LostPets-v2/issues/66), ligadas à 48, com bloqueios nativos |
| Plano de testes | `docs/specs/publicar-pet/plano-de-testes.md` |
| Protótipo (código) | rotas em `apps/web/src/app/prototipo/` (índice em `/prototipo`); componentes reaproveitáveis em `apps/web/src/publicacao/`; `mocks/` é descartável |
| Protótipo (capturas) | `docs/specs/publicar-pet/prototipo/` |
| Relatório de gates | `docs/specs/publicar-pet/relatorio-gates.md` |
| Bugs | `docs/specs/publicar-pet/bugs.md` |
| ADRs desta feature | nenhum completo; 8 linhas no registro leve |
| PR | |

## Tickets (preenchido durante a etapa 05)

| Ticket | Complexidade | Status | Commit | Observação |
|---|---|---|---|---|
| [49](https://github.com/alissonmds00/LostPets-v2/issues/49) Todo anúncio passa a ter dono | média | ☐ | | pode começar já |
| [50](https://github.com/alissonmds00/LostPets-v2/issues/50) Cidades do IBGE por UF | baixa | ☐ | | pode começar já |
| [51](https://github.com/alissonmds00/LostPets-v2/issues/51) Esqueleto: publicar com foto, do formulário à lista | alta | ☐ | | bloqueado por 49, 50 |
| [52](https://github.com/alissonmds00/LostPets-v2/issues/52) Erros ao lado de cada campo | média | ☐ | | bloqueado por 51 |
| [53](https://github.com/alissonmds00/LostPets-v2/issues/53) Fotos reduzidas, conferidas e sem metadados | alta | ☐ | | bloqueado por 52 |
| [54](https://github.com/alissonmds00/LostPets-v2/issues/54) WhatsApp válido e nunca público | média | ☐ | | bloqueado por 52, 60 |
| [55](https://github.com/alissonmds00/LostPets-v2/issues/55) Localização confiável e só aproximada | alta | ☐ | | bloqueado por 52 |
| [56](https://github.com/alissonmds00/LostPets-v2/issues/56) Publicação auditada, tudo ou nada | alta | ☐ | | bloqueado por 53 |
| [57](https://github.com/alissonmds00/LostPets-v2/issues/57) Tentar de novo sem duplicar | alta | ☐ | | bloqueado por 55, 56 |
| [58](https://github.com/alissonmds00/LostPets-v2/issues/58) Limite de 5 anúncios em 30 dias | alta | ☐ | | bloqueado por 54, 57 |
| [59](https://github.com/alissonmds00/LostPets-v2/issues/59) Versão nova dos termos | baixa | ☐ | | bloqueado por 58 |
| [60](https://github.com/alissonmds00/LostPets-v2/issues/60) "Este anúncio é seu" e Compartilhar | média | ☐ | | bloqueado por 51 |
| [61](https://github.com/alissonmds00/LostPets-v2/issues/61) Editar os dados do anúncio | alta | ☐ | | bloqueado por 58 |
| [62](https://github.com/alissonmds00/LostPets-v2/issues/62) Editar fotos e localização | alta | ☐ | | bloqueado por 61 |
| [63](https://github.com/alissonmds00/LostPets-v2/issues/63) Falha ao editar não muda nada | média | ☐ | | bloqueado por 62 |
| [64](https://github.com/alissonmds00/LostPets-v2/issues/64) Os textos sobrevivem à recarga | média | ☐ | | bloqueado por 59, 63 |
| [65](https://github.com/alissonmds00/LostPets-v2/issues/65) Retirar o protótipo da publicação | baixa | ☐ | | bloqueado por 64 |
| [66](https://github.com/alissonmds00/LostPets-v2/issues/66) Cronometrar uma publicação | baixa | ☐ humano | | bloqueado por 65 |

## Pendências e decisões adiadas

- Ver a seção 11 do `descoberta.md`.
- Artefatos das etapas 01 a 04 commitados em `feat/publicar-pet`, sem push.
- Os tickets 61 e 62 passam da meta de ~300 linhas, assim como o 51, com o motivo no próprio ticket.
- Máquina: Node 24.24.0 instalado pelo nvm sem ativar (o ativo segue o 22). No Bash, ponha a pasta dele na frente do `PATH`.

## Próximo passo

Molde `05` em andamento: ver a tabela de tickets.
