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
| 05 | Implementação | ☑ | 2026-12-25 | tickets 49 a 65; code review em 2 levas, 16 bugs corrigidos; na ponta `77453e3`: 493 testes de integração, 87 unitários e 71 E2E verdes; sobras em `bugs.md` |
| 06 | Gates e testes | ☑ | 2026-12-25 | SHA `040270a`: G1 a G7 e G9 verdes (87 unitários, 493 de integração, 71 E2E, gitleaks); QA de tela: fluxos verdes, BUG-01 a 09 verificados, 3 bugs novos (BUG-23 alto, 24 e 25 baixos) |
| 07 | Correção de bugs | ◐ | 2026-12-25 | rodada 1: BUG-23 a 25 |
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
| [49](https://github.com/alissonmds00/LostPets-v2/issues/49) Todo anúncio passa a ter dono | média | ☑ | `3f4159d` | CA-50 verde; E2E não executado (portas em uso); os exemplos são da conta fictícia, criada pela migration `0006` |
| [50](https://github.com/alissonmds00/LostPets-v2/issues/50) Cidades do IBGE por UF | baixa | ☑ | `9b59a66` | `GET /cidades` verde; condições de uso confirmadas pelo Decreto 8.777/2016, não em página do IBGE; nenhuma tela credita a fonte |
| [51](https://github.com/alissonmds00/LostPets-v2/issues/51) Esqueleto: publicar com foto, do formulário à lista | alta | ☑ | `7d2615f` | CA-37, CA-38 (publicar) e CA-42 (ponto) verdes; percorrido no navegador a 390 px; "Publicar anúncio" não aparece em Entrar, nos termos nem no formulário |
| [52](https://github.com/alissonmds00/LostPets-v2/issues/52) Erros ao lado de cada campo | média | ☑ | `c103593` | CA-39 verde; se a API recusar só a cidade, o foco pode não chegar ao campo |
| [53](https://github.com/alissonmds00/LostPets-v2/issues/53) Fotos reduzidas, conferidas e sem metadados | alta | ☑ | `7ee8268` | CA-44 (publicar) verde; o limite de 3 MB na tela é fixo, e só a API segue o `.env`; HEIC, Safari e Firefox não testados |
| [54](https://github.com/alissonmds00/LostPets-v2/issues/54) WhatsApp válido e nunca público | média | ☑ | `afbd551` | CA-46 (publicar) verde; número colado com caracteres invisíveis ou travessão é recusado: avaliar no code review |
| [55](https://github.com/alissonmds00/LostPets-v2/issues/55) Localização confiável e só aproximada | alta | ☑ | `c112e58` | CA-42, CA-43 (publicar) e fluxo E2E 2 verdes; E2E completo verde (60); "fora do Brasil" só aparece ao publicar; folga de 10 km exclui ilhas do litoral do MA (até 17 km): ampliar no code review |
| [56](https://github.com/alissonmds00/LostPets-v2/issues/56) Publicação auditada, tudo ou nada | alta | ☑ | `1ab7781` | CA-45 (publicar) verde; corrigiu queda da API quando o banco caía no meio de uma transação; "CA-44 as fotos ficam na ordem escolhida" pode falhar por demora do LocalStack: estabilizar no code review |
| [57](https://github.com/alissonmds00/LostPets-v2/issues/57) Tentar de novo sem duplicar | alta | ☑ | `5e273b3` | CA-41 e fluxo E2E 4 verdes; E2E completo verde (62); a 64 precisa guardar a chave do envio no rascunho, senão entrar de novo pode duplicar; "CA-19 falha 503 é registrada" falhou uma vez por tempo |
| [58](https://github.com/alissonmds00/LostPets-v2/issues/58) Limite de 5 anúncios em 30 dias | alta | ☑ | `0f1526e` | CA-40 e fluxo E2E 5 verdes; a tela diz "5 anúncios em 30 dias" fixo: com outros valores no `.env`, o texto fica errado |
| [59](https://github.com/alissonmds00/LostPets-v2/issues/59) Versão nova dos termos | baixa | ☑ | `eeb531f` | CA-51 verde; versão de 2026-12-25; texto igual ao rascunho aprovado |
| [60](https://github.com/alissonmds00/LostPets-v2/issues/60) "Este anúncio é seu" e Compartilhar | média | ☑ | `1620a3b` | "ver o próprio anúncio" verde; contato não chega ao navegador; a 61 precisa acrescentar a data de publicação à resposta; menu real de um aparelho não testado |
| [61](https://github.com/alissonmds00/LostPets-v2/issues/61) Editar os dados do anúncio | alta | ☑ | `5ab5ff5` | CA-47 (dados), CA-48 e CA-49 verdes; na edição, sessão vencida perde as mudanças, e a tela avisa; telas em 1440 px não conferidas |
| [62](https://github.com/alissonmds00/LostPets-v2/issues/62) Editar fotos e localização | alta | ☑ | `51c159b` | CA-47 (fotos e local), CA-42 a CA-44 na edição e fluxo E2E 3 verdes; E2E completo verde (66); foto removida pode sobrar no armazenamento em falha rara |
| [63](https://github.com/alissonmds00/LostPets-v2/issues/63) Falha ao editar não muda nada | média | ☑ | `77906f7` | CA-45 (editar) e logs verdes; nenhum teste pendente na API; pior tempo medido de 11 s |
| [64](https://github.com/alissonmds00/LostPets-v2/issues/64) Os textos sobrevivem à recarga | média | ☑ | `53a27bf` | CA-52 e fluxo E2E 1 verdes; E2E completo verde (69), nenhum pendente; "voltar" do navegador depois de publicar abre Conferir vazio: corrigir no code review |
| [65](https://github.com/alissonmds00/LostPets-v2/issues/65) Retirar o protótipo da publicação | baixa | ☑ | `c3a6884` | protótipo removido; capturas mantidas; carga em 2026-12-25: p95 8,2 ms com 10 mil anúncios (i5-14600K, 16 GB, Windows 11), falta anotar na issue |
| [66](https://github.com/alissonmds00/LostPets-v2/issues/66) Cronometrar uma publicação | baixa | ☐ humano | | bloqueado por 65 |

## Pendências e decisões adiadas

- Ver a seção 11 do `descoberta.md`.
- Abertos em `bugs.md`: BUG-13 (só o CA-44, instável e não reproduzido) e BUG-17 a 21, adiados. Todos baixos.
- Tela nova, fora do protótipo, a conferir com o usuário: "O envio anterior deu certo" (BUG-03).
- Falta anotar na issue 65 o p95 da carga. A issue 66 é humana.
- A branch é só local: nenhum push.
- `.env` local: quem usa `pnpm run dev` precisa acrescentar `FOTO_TAMANHO_MAXIMO_EM_BYTES=3145728`, `ANUNCIOS_LIMITE=5` e `ANUNCIOS_PERIODO_EM_DIAS=30`.
- Máquina: Node 24.24.0 instalado pelo nvm sem ativar (o ativo segue o 22). No Bash, ponha a pasta dele na frente do `PATH`. Os contêineres `lost-pets-*` são do usuário e têm o código anterior. Para o E2E sem pará-los, `bash .wf/e2e-portas.sh` troca as portas para 3200 a 3202 (não commitar), com `E2E_BASE_URL` e `E2E_BASE_URL_SEM_DEMONSTRACAO`.

## Próximo passo

Molde `07` em andamento: ver `bugs.md`. O sistema dos gates (`lost-pets-gates`, portas 3200, 3201, 4666 e 5533) segue no ar, a partir de `.claude/worktrees/gates`; derrubar ao fim.
