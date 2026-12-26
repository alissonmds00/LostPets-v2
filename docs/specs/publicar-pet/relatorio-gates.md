# Relatório de gates: Publicação de anúncio

## Etapa 06 (gates e testes)

- **Data:** 2026-12-25
- **SHA testado:** `040270a` (branch `feat/publicar-pet`), árvore limpa, na cópia `.claude/worktrees/gates`.
- **Resultado do bloco:** todos os gates passaram (A a D, G7 e G9). Nenhum teste falhou, então não há BUG novo nem reexecução de teste.

| gate | status | evidência (caminho do log, na cópia `.wf/logs/`) | resumo |
|---|---|---|---|
| G1 lint | verde | `.wf/logs/lint.log` | `eslint --max-warnings 0 .` sem erros (exit 0) |
| G2 typecheck | verde | `.wf/logs/typecheck.log` | `pnpm -r run typecheck` em web e API (exit 0) |
| G2 build | verde | `.wf/logs/build.log` | build de todos os pacotes concluído (exit 0) |
| G3 unitários | verde | `.wf/logs/test-unit.log` | API: 1 arquivo, 38 passaram; web: 4 arquivos, 49 passaram; nenhum pulado |
| G3 integração | verde | `.wf/logs/test-integration.log` | API: 19 arquivos, 493 passaram, 0 pulados (exit 0; ~234 s) |
| G4 E2E (Playwright) | verde | `.wf/logs/test-e2e.log` | 71 passaram (57 celular, 14 desktop), 0 pulados, exit 0; 3,9 min. Portas trocadas para 3200 a 3202 e restauradas (`git status` limpo) |
| G5 rastreabilidade | verde | logs acima; `grep -rn "pendente: CA-" apps` vazio | CA-37 a CA-53 têm teste que passou: todos na integração, exceto CA-52, citado por 2 testes E2E que passaram (`publicacao-fluxos.spec.ts`). CA-39, 44, 48, 49 e 50 também aparecem só na integração; nenhum teste pulado |
| G6 casos de borda | verde | leitura dos títulos em `.wf/logs/test-integration.log` e `.wf/logs/test-e2e.log` | todos os itens do checklist de `plano-de-testes.md` têm teste que passou (conferido pelo título; sem ler o corpo de cada teste) |
| G7 sobe e responde | verde, com 2 ressalvas | `.wf/logs/up.log` | `up` com `COMPOSE_PROJECT_NAME=lost-pets-gates` e `COMPOSE_FILE=compose.yaml;.wf/compose.gates.yaml`: banco, armazenamento, API e web `healthy`. `docker compose ps` mostra só o projeto `lost-pets-gates` (portas 3200, 3201, 4666, 5533). `http://localhost:3201/health` responde 200 com `{"status":"ok"}`; `http://localhost:3200/` responde 200. `health` e `down` não rodados (ver observações). Sistema deixado no ar para o QA |
| G9 segurança | verde | `.wf/logs/security.log` | gitleaks v8.30.1 sobre o histórico (3,78 MB): nenhum vazamento |

### Observações (sem BUG)

- **G4, primeira tentativa:** o E2E não rodou. Passei `--reporter=verbose` a `pnpm run test:e2e`, e o Playwright tentou carregar `verbose` como módulo. Foi erro de comando, não de teste. Reexecutado sem a flag, com o reporter `list` do `playwright.config.ts`, que lista os 71 testes.
- **G7, `health` não rodado:** o script `health` do `package.json` usa fixas as portas 3000 e 3001 (as do usuário). Conferi a mesma coisa em 3201 e 3200, como pedido.
- **G7, ressalva de isolamento:** por engano, durante a conferência, fiz duas requisições GET a `http://localhost:3001/health` e `http://localhost:3000/` (contêineres do usuário, projeto `lost-pets`). Responderam 200. Não houve escrita nem parada, mas os contêineres do usuário foram acessados.
- **G7, `down` não rodado:** conforme pedido, o sistema `lost-pets-gates` segue no ar para o QA de telas. Derrubar depois com `COMPOSE_FILE="compose.yaml;.wf/compose.gates.yaml" COMPOSE_PROJECT_NAME=lost-pets-gates` (`pnpm run down` com as mesmas variáveis).
- **G5, CA-52:** sem teste de integração; coberto só pelo fluxo "entrar, publicar um Perdido com foto e ver o detalhe", em celular e em desktop (2 testes E2E que passaram). Nenhum teste de integração cita CA-52.
- **Instabilidade (BUG-13):** nenhum dos dois testes citados no BUG-13 falhou nesta execução. Nada marcado como "instável".
- **Contagem defasada:** o `plano-de-testes.md` ainda diz "API: 490 verdes" (integração) e "69 verdes" (E2E). Nesta execução foram 493 e 71. Não é falha.
- **Portas do E2E:** os 4 arquivos foram restaurados com `git checkout --`; `git status --short` vazio na cópia.


## Etapa 06: QA de frontend (G8)

- **Data:** 2026-12-25
- **SHA testado:** `040270a`, sistema `lost-pets-gates` em `http://localhost:3200` (imagem de produção) e API em `3201`. Os contêineres do usuário não foram acessados (o navegador bloqueava as portas 3000, 3001, 4566 e 5433).
- **Método:** Chromium por scripts Playwright em 390 e 1440 px (reflow também em 320 px). Conta, senha e aceite gravados no banco 5533; entrada pela tela. Falhas reais: armazenamento e banco congelados, resposta do envio descartada, sessão e aceite apagados, estado do anúncio trocado, tabela do contato renomeada e restaurada (consulta do dono). Simuladas na resposta: foto recusada pela API, 413 e recusa só da cidade. Relógio do navegador adiantado (BUG-04).
- **E2E dos fluxos críticos:** não rodaram de novo (vale o G4 no mesmo SHA).

| gate | status | evidência (em `docs/specs/publicar-pet/qa/`) | resumo |
|---|---|---|---|
| G8a fluxos e estados | verde | `comp-passos-*.png`, `comp-erros-por-campo-390.png`, `comp-localizacao-falhas-390.png`, `comp-envio-e-limite-390.png`, `comp-editar-*.png` | os 3 tipos com 1 e 5 fotos publicados nos dois tamanhos; lista "Só de tela" conferida; edição (dados, fotos, local, falha, sem resposta, sessão, aceite, saiu do ar, estados fora do ar, outra conta, não abriu); limite; recarga em cada passo e voltar/avançar. BUG-01 a BUG-09 verificados |
| G8b visual | reprovado (BUG-23) | `comp-*.png`, `bug23-lista-estouro-390.png`, `bug25-1de5-320.png` | telas novas fiéis ao protótipo nos dois tamanhos, inclusive a edição em 1440; a lista pública quebra no celular com dado longo sem espaço (BUG-23); BUG-25 em 320 px |
| G8c saúde e acessibilidade | reprovado (BUG-23, BUG-24) | `teclado-foco-1440.png`, `bug24-foco-perdido-1440.png` | console e rede sem erro fora dos provocados; publicar e editar só pelo teclado, com ordenação de fotos e escolha da cidade, e foco visível; o foco se perde em quatro ações (BUG-24); campos rotulados; alvos de 44 px nas telas novas; rolagem horizontal só na lista (BUG-23); contato fora do HTML e dos dados do Next para dono, outro usuário e visitante; `sessionStorage` sem WhatsApp nem coordenada |

### Observações (sem BUG)

- O navegador converte para JPEG qualquer formato que abre: um GIF é aceito na tela, embora o recado de recusa cite só JPEG, PNG e WebP. É intencional no código (HEIC do Safari).
- "Foto passa de 3 MB mesmo depois de reduzida" não foi provocável no aparelho; conferida só a resposta simulada da API.
- O banco dos gates ficou com as contas e os anúncios do QA. O anúncio "QA 320 …" mantém o BUG-23 reproduzível em `http://localhost:3200/`.
- Não verificados: cronometragem da publicação (trabalho humano), aparelho real, câmera, leitor de tela, medição instrumental de contraste, espera de 60 s (RNF-14) e a recusa do BUG-04 pela API em outro dia (o relógio do servidor não foi mexido).

## Revalidação após as correções (BUG-23 a BUG-25)

- **Data:** 2026-12-26
- **SHA testado:** `5fa8996` (correções `b7898d8`, `ab94eb3` e `9586e5c`), sistema `lost-pets-gates` reconstruído, mesmo banco. Só o QA de tela.

| item | status | evidência (em `docs/specs/publicar-pet/qa/`) | resumo |
|---|---|---|---|
| BUG-23 | verificado | medições | lista sem rolagem lateral em 320, 390 e 1440 px, em "Todos", nos três filtros e depois de "Ver mais", com os anúncios longos presentes |
| BUG-24 | verificado | medições | os quatro casos pelo teclado em 390 e 1440 px; o foco não sai de quem já foi para outro campo, clicou fora ou rolou durante a espera; com o mouse não aparece anel |
| BUG-25 | verificado | medições | em `372749e`, depois de reaberto em `5fa8996` ("Próxima" passava 7 px do cartaz em Conferir a 360 px): 54 medições em Conferir (publicar e editar) e detalhe, com 2 e 5 fotos, em 320 a 390 px; contador em uma linha, botões dentro do cartaz (pior folga 6,5 px, em Conferir a 375) e de no mínimo 110 × 48 px, sem rolagem horizontal |
| Regressão em volta | verde | medições | título com foco a cada passo, primeiro erro de cada passo, cidade recusada sozinha (BUG-09) e lista em 1440 px como o protótipo |

- **Fotos antigas do QA:** o armazenamento foi recriado na reconstrução, e os anúncios publicados antes mostram "A foto não carregou" (404). É do ambiente, não do código.
- **Não verificados:** leitor de tela, aparelho real e o foco na 5ª foto escolhida com o mouse ou pela câmera.

### Gates completos depois das correções

| gate | status | SHA | resumo |
|---|---|---|---|
| G1 lint, G2 typecheck e build | verde | `5fa8996` e `372749e` | sem erros |
| G3 unitários | verde | `372749e` | API 38, web 49 |
| G3 integração | verde | `5fa8996` | 493 passaram, 0 pulados |
| G4 E2E | verde | `372749e` | 72 passaram, 0 pulados, com a regressão do BUG-23 |
| G9 segurança | verde | `5fa8996` | gitleaks sem vazamento |

Entre `5fa8996` e `372749e` só mudou uma classe de estilo em `galeria.tsx`, por isso a integração não foi repetida. O sistema `lost-pets-gates` foi derrubado, com o volume.
