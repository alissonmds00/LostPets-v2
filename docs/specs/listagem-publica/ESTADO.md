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
| 05 | Implementação | ☑ | 2026-12-23 | 20 tickets; code review e correções feitos; sobras em `bugs.md` |
| 06 | Gates e testes | ☑ | 2026-12-23 | G1 a G9 verdes; 3 bugs novos (BUG-09 a BUG-11) em `bugs.md` |
| 07 | Correção de bugs | ☑ | 2026-12-23 | BUG-10 a 14 corrigidos; abertos BUG-01 a 09 e 15, todos baixos |
| 08 | PR e merge | ◐ | 2026-12-23 | PR aberto; falhas da CI corrigidas (BUG-13 e 14); merge espera confirmação |

Legenda: ☐ pendente · ◐ em andamento · ☑ concluída · ⤳ pulada (registre o motivo)

## Artefatos

| Artefato | Caminho |
|---|---|
| Descoberta | `docs/specs/listagem-publica/descoberta.md` |
| Spec | [issue 2](https://github.com/alissonmds00/LostPets-v2/issues/2) |
| Tickets | issues 3 a 23, sub-issues da [issue 2](https://github.com/alissonmds00/LostPets-v2/issues/2); o ticket NN é a issue NN+2 |
| Plano de testes | `docs/specs/listagem-publica/plano-de-testes.md` |
| Esqueletos de teste | `apps/api/test/`, `apps/web/e2e/` |
| Protótipo (código) | removido no ticket da issue 22 (ver histórico); componentes em `apps/web/src/anuncios/componentes/` |
| Design | `DESIGN.md` |
| Protótipo (capturas) | `docs/specs/listagem-publica/prototipo/` |
| Relatório de gates | `docs/specs/listagem-publica/relatorio-gates.md` |
| Bugs | `docs/specs/listagem-publica/bugs.md` |
| ADRs desta feature | nenhum completo; 12 linhas no registro leve de `docs/adr/README.md` |
| PR | [25](https://github.com/alissonmds00/LostPets-v2/pull/25) |

## Tickets (preenchido durante a etapa 05)

| Ticket | Complexidade | Status | Commit | Observação |
|---|---|---|---|---|
| [3](https://github.com/alissonmds00/LostPets-v2/issues/3) Walking skeleton: lista de anúncios Ativos, do banco à tela | alta | ☑ | `693e6ad` | CA-01 verde; Postgres de dev na porta 5433 |
| [4](https://github.com/alissonmds00/LostPets-v2/issues/4) Sistema inteiro em contêineres, com E2E provado pela lista vazia | alta | ☑ | `1a2217f` | CA-04 verde; harness E2E pronto; não testado em Linux/CI |
| [5](https://github.com/alissonmds00/LostPets-v2/issues/5) O banco recusa anúncio que viola o domínio | média | ☑ | `ecf19a5` | CA-18 verde |
| [6](https://github.com/alissonmds00/LostPets-v2/issues/6) Detalhe do anúncio, com 404 e erro padrão | média | ☑ | `59ff413` | CA-07 a CA-09 verdes; `%E0%A4%A` corrigido no ticket da issue 20 |
| [7](https://github.com/alissonmds00/LostPets-v2/issues/7) "Ver mais" com paginação por cursor | alta | ☑ | `014f665` | CA-02 e CA-03 verdes; cursor sem itens restantes corrigido no review |
| [8](https://github.com/alissonmds00/LostPets-v2/issues/8) CI com lint de fronteiras, tipos, testes e build | média | ☑ | `262d298` | workflow não rodou em CI real |
| [9](https://github.com/alissonmds00/LostPets-v2/issues/9) Seed repetível, com fotos no armazenamento | média | ☑ | `82ad727` | CA-15 verde; envio ao R2 real não testado |
| [10](https://github.com/alissonmds00/LostPets-v2/issues/10) Filtro por tipo e andamento na lista | média | ☑ | `e64cd01` | CA-04 e CA-05 verdes; "Voltar aos mais recentes" reposto no review |
| [11](https://github.com/alissonmds00/LostPets-v2/issues/11) Galeria de fotos e explicação do contato | média | ☑ | `cf53c6b` | CA-07, CA-09 e CA-10 verdes |
| [12](https://github.com/alissonmds00/LostPets-v2/issues/12) Saúde da API e limite de tempo no banco | média | ☑ | `f96c6e0` | CA-13 e CA-14 verdes; detalhe faz 2 consultas e pode passar de 5 s |
| [13](https://github.com/alissonmds00/LostPets-v2/issues/13) Prévia do link compartilhado | baixa | ☑ | `bb7a0ef` | CA-11 verde |
| [14](https://github.com/alissonmds00/LostPets-v2/issues/14) Endereço inválido: 400 na API e tela com saída | média | ☑ | `fc50d02` | CA-06 verde |
| [15](https://github.com/alissonmds00/LostPets-v2/issues/15) "Há N dias" na lista e no detalhe | média | ☑ | `beb0f03` | CA-16 verde |
| [16](https://github.com/alissonmds00/LostPets-v2/issues/16) Foto que falha vira espaço neutro | baixa | ☑ | `653f543` | CA-17 verde; produção já atendia, só o teste mudou |
| [17](https://github.com/alissonmds00/LostPets-v2/issues/17) Abrir um anúncio: andamento na lista e página indisponível | média | ☑ | `21b8caa` | CA-07 e CA-08 verdes |
| [18](https://github.com/alissonmds00/LostPets-v2/issues/18) Tela de falha com "Tentar de novo" | média | ☑ | `01b04e6` | CA-14 verde na tela |
| [19](https://github.com/alissonmds00/LostPets-v2/issues/19) Faixa de demonstração | baixa | ☑ | `0b59fe7` | CA-12 verde; 404 padrão corrigido no review |
| [20](https://github.com/alissonmds00/LostPets-v2/issues/20) Logs da API e do web sem dado pessoal | média | ☑ | `ca0eaa4` | CA-19 verde; `%E0%A4%A` agora dá 404 |
| [21](https://github.com/alissonmds00/LostPets-v2/issues/21) Script de carga: lista em até 300 ms com 10 mil anúncios | média | ☑ | `a67f26d` | `pnpm run carga`: p95 12,1 ms (i5-14600K, 16 GB, Windows 11); falta anotar a medição na issue |
| [22](https://github.com/alissonmds00/LostPets-v2/issues/22) Retirar as rotas e o código do protótipo | baixa | ☑ | `98ad52a` | protótipo removido; capturas mantidas |
| [23](https://github.com/alissonmds00/LostPets-v2/issues/23) Escolher as fotos reais dos exemplos e conferir as licenças | baixa | ☐ humano | | bloqueado por 9 |

## Pendências e decisões adiadas

- Ver a seção 11 do `descoberta.md`.
- Etapas 01 a 04 commitadas em `feat/listagem-publica` e enviadas ao GitHub.
- Máquina: Node 24.24.0 instalado pelo nvm sem ativar (o ativo segue o 22), com pnpm 12.30.1 dentro dele; `nvm use 24.24.0` antes de rodar os comandos. Postgres de dev na porta 5433.
- Commits da etapa 05 só locais (sem push). A CI nunca rodou de verdade; E2E não testado em Linux.
- Issues 3 a 22 seguem abertas; fecham com o PR. Falta anotar na issue 21 a medição de carga.
- Issue 23 (fotos reais e licenças) é humana.
- Base mínima do monorepo criada na etapa 03 (workspace pnpm, Next.js, Vitest, Playwright); o restante da fundação fica para os tickets.
- Sobras do code review: `bugs.md`.

## Próximo passo

Molde `08`: com a CI verde, confirmar o merge do PR 25 (rebase).
