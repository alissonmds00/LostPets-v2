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
| Tickets | issues [28](https://github.com/alissonmds00/LostPets-v2/issues/28) a [45](https://github.com/alissonmds00/LostPets-v2/issues/45), ligadas à 27, com bloqueios nativos |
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
| [28](https://github.com/alissonmds00/LostPets-v2/issues/28) Entrar com o Google, da tela Entrar ao nome no cabeçalho | alta | ☐ | |  |
| [29](https://github.com/alissonmds00/LostPets-v2/issues/29) Texto completo dos termos | baixa | ☐ | |  |
| [30](https://github.com/alissonmds00/LostPets-v2/issues/30) Login registrado em auditoria imutável | alta | ☐ | | bloqueado por 28 |
| [31](https://github.com/alissonmds00/LostPets-v2/issues/31) Aceitar os termos | alta | ☐ | | bloqueado por 29 e 30 |
| [32](https://github.com/alissonmds00/LostPets-v2/issues/32) Falha na volta do Google | média | ☐ | | bloqueado por 31 |
| [33](https://github.com/alissonmds00/LostPets-v2/issues/33) Perfil com sessão exigida | média | ☐ | | bloqueado por 32 |
| [34](https://github.com/alissonmds00/LostPets-v2/issues/34) Conta reconhecida pelo identificador do Google | média | ☐ | | bloqueado por 32 |
| [35](https://github.com/alissonmds00/LostPets-v2/issues/35) Sair e sair de todos os aparelhos | média | ☐ | | bloqueado por 33 |
| [36](https://github.com/alissonmds00/LostPets-v2/issues/36) Não aceitar os termos | média | ☐ | | bloqueado por 35 |
| [37](https://github.com/alissonmds00/LostPets-v2/issues/37) Anúncio muda para quem entrou | média | ☐ | | bloqueado por 33 |
| [38](https://github.com/alissonmds00/LostPets-v2/issues/38) Editar o nome | média | ☐ | | bloqueado por 34 e 35 |
| [39](https://github.com/alissonmds00/LostPets-v2/issues/39) Definir a senha no Perfil | alta | ☐ | | bloqueado por 38 |
| [40](https://github.com/alissonmds00/LostPets-v2/issues/40) Entrar com e-mail e senha | alta | ☐ | | bloqueado por 36, 37 e 39 |
| [41](https://github.com/alissonmds00/LostPets-v2/issues/41) Limite de tentativas de senha | alta | ☐ | | bloqueado por 40 |
| [42](https://github.com/alissonmds00/LostPets-v2/issues/42) Trocar a senha | média | ☐ | | bloqueado por 41 |
| [43](https://github.com/alissonmds00/LostPets-v2/issues/43) Nada sensível em logs nem em URLs | média | ☐ | | bloqueado por 34, 36 e 42 |
| [44](https://github.com/alissonmds00/LostPets-v2/issues/44) Retirar o protótipo da autenticação | baixa | ☐ | | bloqueado por 43 |
| [45](https://github.com/alissonmds00/LostPets-v2/issues/45) Criar a credencial do Google e conferir o login real | baixa | ☐ humano | |  |

## Pendências e decisões adiadas

- Ver a seção 11 do `descoberta.md`.
- A `deploy-producao` foi adiada: o sistema roda só localmente, e o acesso restrito (RF-07) foi para ela.

## Próximo passo

Molde `05` (implementação), em sessão nova. Podem começar já: 28 e 29. Para o usuário: criar a credencial do Google (45), que só é usada na etapa 06.
