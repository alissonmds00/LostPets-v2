# Estado da feature: Listagem pública de pets

> Checkpoint do workflow. Toda sessão nova começa lendo este arquivo, e é ele que permite usar `/clear` entre etapas sem perder contexto.
> Mantenha até ~80 linhas e aponte para os artefatos em vez de copiar o conteúdo deles. Copiar conteúdo transforma o checkpoint em mais uma fonte de tokens e de divergência.

| Campo | Valor |
|---|---|
| Slug | `listagem-publica` |
| Pasta da feature | `docs/specs/listagem-publica` |
| Branch base | `main` |
| Branch de integração | `feat/listagem-publica` |
| Tracker | GitHub (`alissonmds00/LostPets-v2`) |
| Tem frontend | sim |

## Etapas

| # | Etapa | Status | Data | Observação |
|---|---|---|---|---|
| 01 | Descoberta | ☑ | 2026-12-23 | confirmada pelo usuário |
| 02 | Spec | ☑ | 2026-12-23 | issue 2; a partir daqui, os CAs valem como estão na spec (CA-01 a CA-19) |
| 03 | Protótipo e testes | ☑ | 2026-12-23 | protótipo aprovado pelo usuário; esqueletos pendentes para os 19 CAs |
| 04 | Tickets | ☑ | 2026-12-23 | 21 tickets publicados e auditados |
| 05 | Implementação | ☐ | | |
| 06 | Gates e testes | ☐ | | |
| 07 | Correção de bugs | ☐ | | |
| 08 | PR e merge | ☐ | | |

Legenda: ☐ pendente · ◐ em andamento · ☑ concluída · ⤳ pulada (registre o motivo)

## Artefatos

| Artefato | Caminho |
|---|---|
| Descoberta | `docs/specs/listagem-publica/descoberta.md` |
| Spec | [issue 2](https://github.com/alissonmds00/LostPets-v2/issues/2) |
| Tickets | issues 3 a 23, sub-issues da [issue 2](https://github.com/alissonmds00/LostPets-v2/issues/2); o ticket NN é a issue NN+2 |
| Plano de testes | `docs/specs/listagem-publica/plano-de-testes.md` |
| Esqueletos de teste | `apps/api/test/`, `apps/web/e2e/` |
| Protótipo (código) | `apps/web/src/prototype/listagem-publica/` (rotas em `apps/web/src/app/prototipo/`) |
| Design | `DESIGN.md` |
| Protótipo (capturas) | `docs/specs/listagem-publica/prototipo/` |
| Relatório de gates | `docs/specs/listagem-publica/relatorio-gates.md` |
| Bugs | `docs/specs/listagem-publica/bugs.md` |
| ADRs desta feature | nenhum completo; 12 linhas no registro leve de `docs/adr/README.md` |
| PR | |

## Tickets (preenchido durante a etapa 05)

| Ticket | Complexidade | Status | Commit | Observação |
|---|---|---|---|---|
| [3](https://github.com/alissonmds00/LostPets-v2/issues/3) Walking skeleton: lista de anúncios Ativos, do banco à tela | alta | ☐ | | sem bloqueio |
| [4](https://github.com/alissonmds00/LostPets-v2/issues/4) Sistema inteiro em contêineres, com E2E provado pela lista vazia | alta | ☐ | | bloqueado por 3 |
| [5](https://github.com/alissonmds00/LostPets-v2/issues/5) O banco recusa anúncio que viola o domínio | média | ☐ | | bloqueado por 3 |
| [6](https://github.com/alissonmds00/LostPets-v2/issues/6) Detalhe do anúncio, com 404 e erro padrão | média | ☐ | | bloqueado por 3 |
| [7](https://github.com/alissonmds00/LostPets-v2/issues/7) "Ver mais" com paginação por cursor | alta | ☐ | | bloqueado por 4 |
| [8](https://github.com/alissonmds00/LostPets-v2/issues/8) CI com lint de fronteiras, tipos, testes e build | média | ☐ | | bloqueado por 4 |
| [9](https://github.com/alissonmds00/LostPets-v2/issues/9) Seed repetível, com fotos no armazenamento | média | ☐ | | bloqueado por 5 |
| [10](https://github.com/alissonmds00/LostPets-v2/issues/10) Filtro por tipo e andamento na lista | média | ☐ | | bloqueado por 7 |
| [11](https://github.com/alissonmds00/LostPets-v2/issues/11) Galeria de fotos e explicação do contato | média | ☐ | | bloqueado por 4, 6 |
| [12](https://github.com/alissonmds00/LostPets-v2/issues/12) Saúde da API e limite de tempo no banco | média | ☐ | | bloqueado por 4, 6 |
| [13](https://github.com/alissonmds00/LostPets-v2/issues/13) Prévia do link compartilhado | baixa | ☐ | | bloqueado por 4, 6 |
| [14](https://github.com/alissonmds00/LostPets-v2/issues/14) Endereço inválido: 400 na API e tela com saída | média | ☐ | | bloqueado por 6, 10 |
| [15](https://github.com/alissonmds00/LostPets-v2/issues/15) "Há N dias" na lista e no detalhe | média | ☐ | | bloqueado por 11 |
| [16](https://github.com/alissonmds00/LostPets-v2/issues/16) Foto que falha vira espaço neutro | baixa | ☐ | | bloqueado por 11 |
| [17](https://github.com/alissonmds00/LostPets-v2/issues/17) Abrir um anúncio: andamento na lista e página indisponível | média | ☐ | | bloqueado por 10, 15 |
| [18](https://github.com/alissonmds00/LostPets-v2/issues/18) Tela de falha com "Tentar de novo" | média | ☐ | | bloqueado por 12, 13, 14 |
| [19](https://github.com/alissonmds00/LostPets-v2/issues/19) Faixa de demonstração | baixa | ☐ | | bloqueado por 8, 17, 18 |
| [20](https://github.com/alissonmds00/LostPets-v2/issues/20) Logs da API e do web sem dado pessoal | média | ☐ | | bloqueado por 12, 18 |
| [21](https://github.com/alissonmds00/LostPets-v2/issues/21) Script de carga: lista em até 300 ms com 10 mil anúncios | média | ☐ | | bloqueado por 8, 10 |
| [22](https://github.com/alissonmds00/LostPets-v2/issues/22) Retirar as rotas e o código do protótipo | baixa | ☐ | | bloqueado por 9, 16, 19 |
| [23](https://github.com/alissonmds00/LostPets-v2/issues/23) Escolher as fotos reais dos exemplos e conferir as licenças | baixa | ☐ humano | | bloqueado por 9 |

## Pendências e decisões adiadas

- Ver a seção 11 do `descoberta.md`.
- Etapas 01 a 04 commitadas em `feat/listagem-publica` e enviadas ao GitHub.
- **Antes da etapa 05:** instalar Node 24 e pnpm 12.
- Base mínima do monorepo criada na etapa 03 (workspace pnpm, Next.js, Vitest, Playwright); o restante da fundação fica para os tickets.
- A decidir nos tickets: `apps/web/AGENTS.md`, que o `next dev` gera sozinho; `next-env.d.ts` fora do `.gitignore`; fonte Archivo baixada do Google no build.

## Próximo passo

Molde `05` (implementação), em sessão nova. Em `{{caminho_do_spec}}`, use a issue 2; em `{{dir_tickets}}`, as issues 3 a 23. Comece pela issue 3, a única sem bloqueio.
