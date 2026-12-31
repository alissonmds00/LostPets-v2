# Relatório de gates: gerir-anuncio

Etapa 06. Data: 2026-12-31. SHA testado: `f9c000a` (branch `feat/gerir-anuncio`). Logs em `.wf/logs/` (fora do git).

Ambiente: Node 24.24.0 (nvm); pnpm 12.30.1 via `npx -y pnpm@12.30.1`, porque o `pnpm` não está instalado no PATH. Testes de integração e E2E no checkout principal, exceto o E2E, rodado em worktree isolada (ver G4).

| gate | status | evidência (caminho do log) | resumo |
|---|---|---|---|
| G1 lint | verde | `.wf/logs/G1-lint.log` | `pnpm run lint` saiu com 0 |
| G2 typecheck | verde | `.wf/logs/G2-typecheck.log` | `pnpm run typecheck` saiu com 0 |
| G2 build | verde | `.wf/logs/G2-build.log` | `pnpm run build` saiu com 0 |
| G3 unitários | verde | `.wf/logs/G3-unit.log` | api 54/54 e web 66/66 passaram |
| G3 integração | verde | `.wf/logs/G3-integration.log` | 28 arquivos, 755 testes passaram, 0 pulados. CA-60 e CA-15 passaram nesta execução, sem reexecução |
| G4 frontend (E2E) | verde | `.wf/logs/G4-e2e.log` | 90 passaram, 0 pulados, nas portas 13060 a 13062 (worktree isolada). Inclui os 3 fluxos de `encerramento-fluxos.spec.ts` |
| G5 rastreabilidade | verde (com ressalva) | esta seção | Todo CA-75 a CA-84 aparece no nome de teste que passou (integração ou E2E). CA-08, CA-40, CA-47 e CA-48, citados na spec, também têm testes que passaram. Nenhum `skip('pendente: CA-`. Ressalva: `grep -rn "pendente: CA-"` acha 3 linhas, todas em comentários de `busca-por-raio.test.ts:2`, `cep.test.ts:2` e `publicacao-por-cep.test.ts:2`. Não são skips; o texto é a instrução "apague a linha `skip('pendente: CA-xx')`". Ver decisão pendente abaixo |
| G6 casos de borda (backend) | verde | `.wf/logs/G3-integration.log` | Conferido pelos títulos de `meus-anuncios.test.ts` (10), `encerramento.test.ts` (23) e `encerramento-falhas-e-auditoria.test.ts` (6): 401, 403, 404, 409, 400, 503, idempotência, concorrência, vazamento em log, migration e seed. Todos passaram |
| G7 sobe e responde | bloqueado | ver seção abaixo | `up` e `down` não rodados: a pilha `lost-pets` do usuário já está no ar, nas mesmas portas e com o mesmo nome de projeto |
| G9 segurança | verde | `.wf/logs/G9-security.log` | gitleaks: no leaks found |

## G7: bloqueio

- Antes do gate, `docker ps` mostra `lost-pets-web-1` (3000), `lost-pets-api-1` (3001), `lost-pets-armazenamento-1` (4566) e `lost-pets-banco-1` (5433) no ar.
- `compose.yaml` fixa `name: lost-pets` e publica 5433 e 4566, então `pnpm run up` reaproveitaria ou recriaria a pilha do usuário, e `pnpm run down` a derrubaria. O `.wf/guia-implementador.md` proíbe parar, recriar ou gravar nela.
- Não foi feito. Para rodar G7, é preciso que o usuário pare a pilha dele, ou autorize a execução.
- Leitura informativa, não é o G7: `pnpm run health` com a pilha do usuário respondeu 200 em `:3001/health` e `:3000/` (`.wf/logs/G7-health-informativo.log`).

## Limpeza

- Worktree temporária `lostpets-gates-06` removida, com o `e2e-isolado.sh desfazer` aplicado antes. O checkout principal ficou sem mudança. `git status` mostra só `?? docs/specs/busca-por-raio/qa/`, que já existia.
- Contêineres e imagens `lostpets-e2e-6*` removidos.

## Decisão pendente

- Os 3 comentários com "pendente: CA-" são texto de instrução, não pendências. Se o usuário quiser o `grep` literalmente vazio, é preciso reescrever esses comentários. Não foi feito, por não ser correção de código.

## Bugs

- Nenhuma falha nova. `bugs.md` segue com BUG-01 e BUG-02, sem alteração.

## G8: verificação no navegador

SHA `f9c000a`. Sistema isolado (worktree temporária, `compose.e2e.yaml`, portas 14080 a 14082); a pilha `lost-pets` não foi usada. Os 3 fluxos de `encerramento-fluxos.spec.ts` rodaram de novo em 390 px e passaram; o resto foi percorrido por um spec provisório, em 390 e 1440 px, descartado depois.

| gate | status | evidência | resumo |
|---|---|---|---|
| G8a fluxos e estados | verde | `qa/g8-medicoes.json`, `qa/g8-extra.json`, `qa/g8-*.png` | Vazio, cinco estados, "Ver mais" (carregando, falha, repetição, foco no primeiro título novo, 31 itens), lista e anúncio que não carregaram, cursor inválido, encerrar dos três tipos, sem escolha, gravando, duplo clique (1 POST), falha certa e sem confirmação, já Encerrado, Expirado, Suspenso, outra conta, inexistente, editar fora do ar, sem aceite com volta, limite, Perfil, bloco do anunciante, voltar e avançar |
| G8b visual | verde | `qa/g8-*-390.png`, `qa/g8-*-1440.png` contra `prototipo/` | Sem desvio perceptível do protótipo nem do `DESIGN.md`; sem rolagem horizontal; título e cidade compridos quebram a linha. Diferenças só de dados de teste |
| G8c saúde e acessibilidade | verde | `qa/g8-medicoes.json` | Sem erro de página. Console: só o 404 do anúncio inexistente e o 500 da ação do "Ver mais" com a falha provocada; `ERR_ABORTED` são pré-carregamentos cancelados. Foco visível e encerramento completo só pelo teclado; rádios com nome; erro com `invalid` e foco; confirmação em `status` com foco; falha em `alert`; ações com 44 px (o título do item Ativo é menor, mas a linha inteira o abre) |

Em `next dev`, a confirmação some depois do "Tentar de novo" (BUG-03, baixa); em produção ela aparece.

Observação, fora da feature e sem bug registrado: com a API fora, o cabeçalho mostra "Entrar" a quem tem sessão, nas telas "Não foi possível abrir/carregar" (`qa/g8-encerrar-nao-carregou-390.png`).

Não conferido: leitor de tela real, contraste medido por ferramenta e `impeccable audit` (não pedido).

## Revalidação (etapa 07)

Data: 2026-12-31. SHA testado: `d5f823c` (branch `feat/gerir-anuncio`, com `085ee81` e `d5f823c`). Node 24.24.0 (nvm, no PATH da sessão); pnpm 12.30.1 via `npx -y pnpm@12.30.1`. Logs em `.wf/logs/07-*.log` (fora do git).

| gate | status | evidência (caminho do log) | resumo |
|---|---|---|---|
| G1 lint | verde | `.wf/logs/07-G1-lint.log` | `pnpm run lint` saiu com 0 |
| G2 typecheck | verde | `.wf/logs/07-G2-typecheck.log` | `pnpm run typecheck` saiu com 0 |
| G2 build | verde | `.wf/logs/07-G2-build.log` | `pnpm run build` saiu com 0 |
| G3 unitários | verde | `.wf/logs/07-G3-unit.log` | api 54/54 e web 66/66 passaram |
| G3 integração | verde | `.wf/logs/07-G3-integration.log` | 28 arquivos, 758 testes passaram, 0 pulados. CA-60 e CA-15 passaram nesta execução, sem reexecução |
| G4 frontend (E2E) | verde | `.wf/logs/07-G4-e2e.log` | 90 passaram, 0 falhas, 0 pulados. Rodou no checkout principal, porque a pilha estava parada. Contêineres `lostpets-e2e-*` removidos ao fim |
| G5 rastreabilidade | verde (com a mesma ressalva) | esta seção | CA-08, 15, 40, 47, 48, 60, 74 a 84 aparecem em nomes de teste que passaram. `grep -rn "pendente: CA-"` acha as mesmas 3 linhas de comentário de `busca-por-raio.test.ts:2`, `cep.test.ts:2` e `publicacao-por-cep.test.ts:2`. `grep "skip("` nos testes de API e E2E não acha nenhum skip real |
| G6 casos de borda (backend) | verde | `.wf/logs/07-G3-integration.log` | Conferido por títulos e asserts de `meus-anuncios.test.ts`, `encerramento.test.ts` e `encerramento-falhas-e-auditoria.test.ts`: 400, 401, 403, 404, 409 e 503 afirmados; idempotência, concorrência, vazamento em log, migration e seed. Todos passaram |
| G7 sobe e responde | verde | `.wf/logs/07-G7-up.log`, `07-G7-health.log`, `07-G7-down.log`, `07-G7-rc.txt` | Pilha `lost-pets` estava parada no início (`docker ps` vazio). `docker compose --profile app up -d --wait --build` saiu com 0; health: 200 em `:3001/health` e `:3000/`; `docker compose --profile app down` saiu com 0, sem `-v`. Nenhum contêiner ao fim |
| G9 segurança | verde | `.wf/logs/07-G9-security.log` | gitleaks: no leaks found |

Nome, senha e aceite (BUG-02, d5f823c): o bloco "BUG-02" de `perfil-e-sessao.test.ts` passou na integração. Encerramento e "Tentar de novo" (BUG-03, 085ee81): os 3 fluxos de `encerramento-fluxos.spec.ts` passaram no E2E de produção. O BUG-03 é só de `next dev`, e não foi reconferido em `dev` nesta rodada.

Bugs: nenhuma falha nova. `bugs.md` não foi alterado. BUG-02 e BUG-03 seguem corrigidos.

Não se aplica a esta revalidação: G8 (seção acima, do SHA `f9c000a`) não foi repetido.

## G8: revalidação no navegador (etapa 07)

SHA `d5f823c`. Só os fluxos das correções 085ee81 (BUG-03) e d5f823c (BUG-02), em 390 e 1440 px. Sistema isolado em worktree temporária (portas 14080 a 14082), com um spec provisório e, só na cópia, o proxy do E2E ampliado para derrubar apenas a lista e trocar a resposta de uma gravação já feita por 503 `sem_confirmacao`. A pilha `lost-pets` não foi usada.

| gate | status | evidência | resumo |
|---|---|---|---|
| G8a BUG-03 | verde | `qa/g8-rev-{prod,dev}-{390,1440}-*.png` | Em `next dev` e produção: a lista falha depois de encerrar, "Tentar de novo" traz a confirmação; ela não reaparece em visita posterior pela navegação interna (depois do retry, depois de sair sem tentar e depois do caminho direto). Controle: com o componente anterior a 085ee81, em `next dev` a 390 px, o mesmo teste falha |
| G8a BUG-02 | verde | `qa/g8-rev-{aceite,nome,senha}-sem-confirmacao-{390,1440}.png` | Produção: aceite, nome e senha dizem que não houve confirmação e que a gravação pode ter sido feita, sem "nada mudou", "continua sendo" ou "continua valendo" |
| G8b visual | verde | mesmas capturas | Sem desvio perceptível nas telas vistas por amostragem |

G8c não foi repetido. Console e rede não foram coletados nesta revalidação.
