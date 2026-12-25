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
| 04 | Tickets | ☑ | 2026-12-24 | 18 tickets (issues 28 a 45), aprovados pelo usuário e auditados; o ticket N é a issue N + 27 |
| 05 | Implementação | ☑ | 2026-12-25 | tickets 28 a 44; code review com 7 bugs corrigidos em 1 rodada; 266 testes de integração, 25 unitários e 58 E2E verdes; sobras em `bugs.md` |
| 06 | Gates e testes | ☑ | 2026-12-25 | SHA `1622b9d`: todos os gates verdes (25 unitários, 266 de integração, 58 E2E, gitleaks); QA de tela com 2 bugs baixos (BUG-17 e 18) |
| 07 | Correção de bugs | ☑ | 2026-12-25 | BUG-17 (`8f7f844`) e BUG-18 (`37d24b5`) em 1 rodada, conferidos no navegador; BUG-19 (`3445197`) corrigido e conferido depois; gates completos verdes em `3445197` |
| 08 | PR e merge | ☑ | 2026-12-25 | PR 46 mergeado; issues 27 a 44 fechadas; a 45 segue com o usuário |

Legenda: ☐ pendente · ◐ em andamento · ☑ concluída · ⤳ pulada (registre o motivo)

## Artefatos

| Artefato | Caminho |
|---|---|
| Descoberta | `docs/specs/autenticacao/descoberta.md` |
| Spec | [issue 27](https://github.com/alissonmds00/LostPets-v2/issues/27) |
| Tickets | issues [28](https://github.com/alissonmds00/LostPets-v2/issues/28) a [45](https://github.com/alissonmds00/LostPets-v2/issues/45), ligadas à 27, com bloqueios nativos |
| Plano de testes | `docs/specs/autenticacao/plano-de-testes.md` |
| Protótipo (código) | removido no ticket 44 (ver histórico); telas reais em `apps/web/src/identidade/`, `perfil/` e `termos/` |
| Protótipo (capturas) | `docs/specs/autenticacao/prototipo/` |
| Relatório de gates | `docs/specs/autenticacao/relatorio-gates.md` |
| Bugs | `docs/specs/autenticacao/bugs.md` |
| ADRs desta feature | nenhum completo; 10 linhas no registro leve e uma ressalva no ADR-0004 |
| PR | [46](https://github.com/alissonmds00/LostPets-v2/pull/46) |

## Tickets (preenchido durante a etapa 05)

| Ticket | Complexidade | Status | Commit | Observação |
|---|---|---|---|---|
| [28](https://github.com/alissonmds00/LostPets-v2/issues/28) Entrar com o Google, da tela Entrar ao nome no cabeçalho | alta | ☑ | `26163a3` | CA-20 e CA-30 (30 dias) verdes; dois primeiros logins simultâneos: um volta a Entrar; e-mail não verificado só é barrado em 32 |
| [29](https://github.com/alissonmds00/LostPets-v2/issues/29) Texto completo dos termos | baixa | ☑ | `9a61225` | `/termos/texto` publicada; sem teste automatizado (o E2E é de 36); sem comparação visual |
| [30](https://github.com/alissonmds00/LostPets-v2/issues/30) Login registrado em auditoria imutável | alta | ☑ | `29ddea3` | CA-32 (login) e CA-33 verdes; o gatilho também recusa `TRUNCATE`; sem `auditoria.module.ts`, a interface é uma função |
| [31](https://github.com/alissonmds00/LostPets-v2/issues/31) Aceitar os termos | alta | ☑ | `d765af5` | CA-23, CA-24 e CA-30 (origem) verdes; `/termos/texto` sem o "Voltar e responder" do protótipo |
| [32](https://github.com/alissonmds00/LostPets-v2/issues/32) Falha na volta do Google | média | ☑ | `c45e64c` | CA-21 e CA-32 verdes; o E2E agora exige a porta 3001 livre |
| [33](https://github.com/alissonmds00/LostPets-v2/issues/33) Perfil com sessão exigida | média | ☑ | `7c1f256` | CA-30 verde; telas do Perfil sem teste automatizado nem conferência visual |
| [34](https://github.com/alissonmds00/LostPets-v2/issues/34) Conta reconhecida pelo identificador do Google | média | ☑ | `aab8531` | CA-22 verde; aplicado por cherry-pick sobre 33 |
| [35](https://github.com/alissonmds00/LostPets-v2/issues/35) Sair e sair de todos os aparelhos | média | ☑ | `e3b543d` | CA-30 e CA-31 verdes; acessar o site por endereço diferente de `WEB_URL` dá 403 ao sair e aceitar |
| [36](https://github.com/alissonmds00/LostPets-v2/issues/36) Não aceitar os termos | média | ☑ | `b8ef94c` | CA-25 e E2E do primeiro acesso verdes; a recusa não tem E2E |
| [37](https://github.com/alissonmds00/LostPets-v2/issues/37) Anúncio muda para quem entrou | média | ☑ | `3f6acd2` | CA-23 e CA-34 verdes, com E2E do anúncio |
| [38](https://github.com/alissonmds00/LostPets-v2/issues/38) Editar o nome | média | ☑ | `0865731` | CA-23, CA-29 e CA-36 verdes; nome do Google fora da regra vira "Usuário" ou é cortado em 60 |
| [39](https://github.com/alissonmds00/LostPets-v2/issues/39) Definir a senha no Perfil | alta | ☑ | `2bdecb6` | CA-26 e CA-28 verdes; código novo `senha_fora_do_tamanho`; o `next.config.ts` desliga o log de ações |
| [40](https://github.com/alissonmds00/LostPets-v2/issues/40) Entrar com e-mail e senha | alta | ☑ | `7feb442` | CA-26, CA-27, RNF-07 e E2E do anúncio com senha verdes; testes não foram vistos falhar antes |
| [41](https://github.com/alissonmds00/LostPets-v2/issues/41) Limite de tentativas de senha | alta | ☑ | `3d4b2da` | CA-27 e RNF-09 verdes; tentativa que termina em 503 continua contada |
| [42](https://github.com/alissonmds00/LostPets-v2/issues/42) Trocar a senha | média | ☑ | `cc76d71` | CA-27, CA-28 e E2E de definir senha e sair verdes; corrigiu a limpeza do E2E quebrada desde 41 |
| [43](https://github.com/alissonmds00/LostPets-v2/issues/43) Nada sensível em logs nem em URLs | média | ☑ | `ca38eb7` | CA-35 verde; nenhum teste pendente em `apps/`; commit `fix` |
| [44](https://github.com/alissonmds00/LostPets-v2/issues/44) Retirar o protótipo da autenticação | baixa | ☑ | `7b6278e` | protótipo removido; capturas mantidas |
| [45](https://github.com/alissonmds00/LostPets-v2/issues/45) Criar a credencial do Google e conferir o login real | baixa | ☐ humano | |  |

## Pendências e decisões adiadas

- Ver a seção 11 do `descoberta.md`.
- A `deploy-producao` foi adiada: o sistema roda só localmente, e o acesso restrito (RF-07) foi para ela.
- Abertos: BUG-08 a 15 em `bugs.md`, todos baixos.
- O `.env` local ganhou as variáveis novas com os valores fictícios do `.env.example`; os do Google são trocados na issue 45.
- Máquina: Node 24.24.0 instalado pelo nvm sem ativar (o ativo segue o 22). No Bash, ponha a pasta dele na frente do `PATH`. Os contêineres `lost-pets-*` estão parados, com código anterior à feature: recrie-os para ver as telas novas. Os gates usaram o projeto `lost-pets-gates`, já removido.

## Próximo passo

Feature concluída. Para o usuário: criar a credencial do Google e conferir o login real (issue 45).
