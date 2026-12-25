# Relatório de gates: Autenticação

## Etapa 06 (gates e testes)

- **Data:** 2026-12-25
- **SHA testado:** `1622b9d` (branch `feat/autenticacao`, árvore limpa no início)
- **Resultado do bloco:** todos os gates passaram; nenhum bloco falhou, então não há BUG novo.

| gate | status | evidência (caminho do log) | resumo |
|---|---|---|---|
| G1 lint | verde | `.wf/logs/lint.log` | `eslint --max-warnings 0 .` sem erros |
| G2 typecheck | verde | `.wf/logs/typecheck.log` | `tsc` em web e API sem erros |
| G2 build | verde | `.wf/logs/build.log` | build de todos os pacotes concluído |
| G3 unitários | verde | `.wf/logs/test-unit.log` | web: 2 arquivos, 25 testes passaram |
| G3 integração | verde | `.wf/logs/test-integration.log` | API: 11 arquivos, 266 testes passaram, nenhum pulado |
| G4 E2E (Playwright) | verde | `.wf/logs/test-e2e.log` | 58 testes passaram (desktop e celular), nenhum pulado |
| G5 rastreabilidade | verde | logs acima e `grep -rn "pendente: CA-"` (vazio) | CA-20 a CA-36 aparecem em títulos de testes que passaram; CA-34 só em E2E (`apps/web/e2e/fluxos.spec.ts`, `autenticacao-fluxos.spec.ts`); zero marcadores `pendente: CA-` |
| G6 casos de borda | verde | leitura dos títulos de `apps/api/test/integration/` e `apps/web/e2e/` | todos os itens marcados em `plano-de-testes.md` têm teste correspondente que passou |
| G7 sobe e responde | verde | `.wf/logs/up.log`, `.wf/logs/health.log`, `.wf/logs/down.log`, `.wf/logs/volume-rm.log` | `up` com `COMPOSE_PROJECT_NAME=lost-pets-gates`: banco, armazenamento, API e web saudáveis; `health` 200 em `:3001/health` e `:3000/`; `down` ok; volume `lost-pets-gates_banco` removido |
| G9 segurança | verde | `.wf/logs/security.log` | gitleaks sobre o histórico: nenhum vazamento |

### Observações (sem BUG)

- `plano-de-testes.md`, seção "Como rodar", ainda diz "263 verdes" na integração e "56 verdes" no E2E; a execução desta etapa deu 266 e 58. A contagem está defasada, não é falha.
- `.wf/logs/` é ignorado pelo git; a evidência de saúde ficou também em `docs/specs/autenticacao/qa/health.log`.
- Os testes do E2E que sobem o web e a API exigiram as portas 3000 a 3002 livres; estavam livres.
- Os contêineres e o volume do projeto `lost-pets` do usuário não foram tocados.

## Etapa 06: QA de frontend (G8)

- **Data:** 2026-12-25
- **SHA testado:** `1622b9d`, sistema `lost-pets-gates` em `http://localhost:3000` (imagens de produção).
- **Método:** Chromium por scripts Playwright, em 1440 e 390 px (reflow também em 320 px). Contas e sessões de teste gravadas no banco do projeto gates; entrada por e-mail e senha na tela. Falhas simuladas com a API parada ou congelada, com a tabela de sessão travada (CA-34) e com a versão dos termos trocada no pedido (CA-24). Nenhum acesso ao Google real.
- **E2E dos fluxos críticos:** não rodaram de novo aqui, porque exigem as portas 3000 a 3002 e o sistema tinha de ficar no ar; vale a execução do G4 no mesmo SHA (58 verdes). Os 4 fluxos foram percorridos à mão nos dois tamanhos.

| gate | status | evidência (em `docs/specs/autenticacao/`) | resumo |
|---|---|---|---|
| G8a fluxos e estados | verde, com 1 ressalva baixa | `qa/verificacoes-de-tela.log` | 4 fluxos ok; toda a lista "Só de tela" conferida (CA-34 com falha na consulta, quem já entrou em Entrar, erro ao lado do campo, nome novo no cabeçalho, versão que muda, "Não aceito", "Tentar de novo", botão em andamento); recusa e telas do Perfil ok; BUG-03, 06 e 07 sem regressão; duplo clique grava uma vez; BUG-18 |
| G8b visual | verde, com 1 ressalva baixa | `qa/comparacao-*.jpg` | telas fiéis ao protótipo e ao `DESIGN.md` nos dois tamanhos (comparação por amostra lado a lado, com 390 px completo nos estados principais e 1440 px nos representativos); diferenças de dados de exemplo apenas; BUG-17 |
| G8c saúde e acessibilidade | verde | `qa/verificacoes-de-tela.log`, `qa/telas/` | sem erro de console nem requisição com falha no navegador; sem rolagem horizontal; nenhum botão, campo ou link fora de parágrafo abaixo de 44 px; campos rotulados, erros ligados por `aria-describedby` e foco no primeiro campo com problema; entrar, aceitar e editar o nome só pelo teclado, com foco visível; logs de web e API sem e-mail, senha ou cookie dos testes |

### Observações (sem BUG)

- BUG-10 confirmado: se a ida ao Google não sai da página, as outras ações de Entrar ficam paradas.
- Não conferidos: login com o Google real e o tempo da métrica de sucesso (issue 45), leitor de tela e medição instrumental de contraste (só os tokens e a inspeção visual).
- Os erros no log da API durante o QA vêm das simulações (retorno sem `state` e tabela travada, código 57014).

## Revalidação após as correções (BUG-17 e BUG-18)

- **Data:** 2026-12-25
- **SHA testado:** `37d24b5` (branch `feat/autenticacao`), depois de `8f7f844` (BUG-17) e `37d24b5` (BUG-18). Desde `1622b9d` só mudaram arquivos de `apps/web/src/`; nenhum teste foi alterado, criado ou removido.
- **Resultado do bloco:** todos os gates passaram (A a D e G9). Nenhum bug novo.

| gate | status | evidência (caminho do log) | resumo |
|---|---|---|---|
| G1 lint | verde | `.wf/logs/lint.log` | `eslint --max-warnings 0 .` sem erros |
| G2 typecheck | verde | `.wf/logs/typecheck.log` | `tsc` em web e API sem erros |
| G2 build | verde | `.wf/logs/build.log` | build de todos os pacotes concluído |
| G3 unitários | verde | `.wf/logs/test-unit.log` | web: 2 arquivos, 25 testes passaram |
| G3 integração | verde | `.wf/logs/test-integration.log` | API: 11 arquivos, 266 testes passaram, nenhum pulado |
| G4 E2E (Playwright) | verde | `.wf/logs/test-e2e.log` | 58 testes passaram, nenhum pulado, nenhum repetido |
| G5 rastreabilidade | verde | logs acima; `grep -rn "pendente: CA-" apps/` vazio | CA-20 a CA-36 (spec da issue 27) aparecem em títulos de testes; CA-34 em `apps/web/e2e/fluxos.spec.ts` e `autenticacao-fluxos.spec.ts` e em `apps/api/test/integration/termos.test.ts` |
| G6 casos de borda | verde | leitura dos títulos de `apps/api/test/integration/` e `apps/web/e2e/` | itens marcados em `plano-de-testes.md` com teste correspondente que passou; os testes não mudaram desde `1622b9d` |
| G7 sobe e responde | verde | `.wf/logs/up.log`, `.wf/logs/health.log`, `.wf/logs/down.log`, `.wf/logs/volume-rm.log` | `up` com `COMPOSE_PROJECT_NAME=lost-pets-gates`: banco, armazenamento, API e web saudáveis; `health` 200 em `:3001/health` e `:3000/`; `down` ok; volume `lost-pets-gates_banco` removido |
| G9 segurança | verde | `.wf/logs/security.log` | gitleaks sobre o histórico (2.48 MB): nenhum vazamento |

### Observações (sem BUG)

- Os 5 contêineres `lost-pets-*-1` do usuário seguem parados, e o volume `lost-pets_banco` segue presente; nada foi tocado.
- O `compose.yaml` fixa `image: lost-pets-api` e `lost-pets-web`, então o `up --build` reaponta essas tags para a imagem nova. Os contêineres do usuário guardam o ID da imagem antiga e continuam como estavam; para ver as telas novas no ambiente do usuário, é preciso recriá-los.
- BUG-17 e BUG-18 são correções de tela. Nenhum gate automatizado as cobre (não há teste novo para elas), então esta revalidação não confirma o comportamento corrigido no navegador; o G8 da etapa 06 foi manual e não foi repetido aqui.
- O gitleaks lê o histórico de commits, não os arquivos não commitados desta etapa (`docs/specs/autenticacao/qa/` e este relatório).

## G8 no navegador: BUG-17, BUG-18 e fluxo crítico 2

- **Data:** 2026-12-25
- **SHA testado:** `37d24b5`, no projeto `lost-pets-gates`, em 390 e 1440 px.
- **Alcance:** só esses fluxos. Os E2E não foram repetidos (58 passaram no mesmo SHA, no bloco acima).

| gate | status | evidência | resumo |
|---|---|---|---|
| G8a fluxos e estados | verde | `qa/revalidacao-navegador.log` | fluxo 2 ok, direto e passando pelo texto completo; BUG-17 e BUG-18 verificados; com a API parada, a tela segue dizendo que nada mudou, e nada mudou |
| G8b visual | verde | `qa/revalidacao-bug17-texto-*.png`, `qa/revalidacao-bug18-*.png`, `qa/revalidacao-fluxo2-termos-*.png` | link abaixo do selo de rascunho, como descrito no BUG-17; avisos sem quebra nas capturas conferidas (amostra) |
| G8c saúde | verde | `qa/revalidacao-navegador.log` | sem erro de console nem resposta 4xx/5xx no navegador; "Voltar e responder" alcançável por teclado, com foco visível e alvo de 44 px |

Nenhum bug novo. Ao fim, `lost-pets-gates-api-1` ficou ativa e saudável.

## Revalidação completa (A a D e G9) no SHA 3445197

- **Data:** 2026-12-25
- **SHA testado:** `3445197` (branch `feat/autenticacao`), com BUG-19 corrigido. Árvore com os arquivos de QA já existentes, sem commit nesta revalidação.
- **Resultado do bloco:** todos os gates passaram (A, B, C, D e G9). Nenhum bug novo, nenhum teste pulado ou repetido.

| gate | status | evidência (caminho do log) | resumo |
|---|---|---|---|
| G1 lint | verde | `.wf/logs/lint.log` | `eslint --max-warnings 0 .` sem erros |
| G2 typecheck | verde | `.wf/logs/typecheck.log` | `pnpm -r run typecheck` sem erros |
| G2 build | verde | `.wf/logs/build.log` | build de todos os pacotes concluído |
| G3 unitários | verde | `.wf/logs/test-unit.log` | web: 2 arquivos, 25 testes passaram |
| G3 integração | verde | `.wf/logs/test-integration.log` | API: 11 arquivos, 266 testes passaram, nenhum pulado |
| G4 E2E (Playwright) | verde | `.wf/logs/test-e2e.log` | 58 testes passaram, nenhum pulado |
| G5 rastreabilidade | verde | logs acima; `grep -rn "pendente: CA-" apps/` vazio | CA-20 a CA-36 aparecem em títulos de `it`/`test`/`describe` nos testes (CA-34 em títulos com vários CAs, em `termos.test.ts`, `fluxos.spec.ts` e `autenticacao-fluxos.spec.ts`); nenhum `it.skip`, `test.skip` ou `.todo` em `apps/` |
| G6 casos de borda | verde | leitura dos títulos de `apps/api/test/integration/` e `apps/web/e2e/` | checagem por palavras-chave sobre os itens marcados em `plano-de-testes.md` (nome, senha em 11/12/128/129, 9 e 11 min, 15 min, 401, 403, 503, `javascript:`, auditoria imutável, outras sessões, versão antiga, conta apagada); todos com título correspondente que passou. Não foi uma leitura item a item |
| G7 sobe e responde | verde | `.wf/logs/up.log`, `.wf/logs/health.log`, `.wf/logs/down.log`, `.wf/logs/volume-rm.log` | `up` com `COMPOSE_PROJECT_NAME=lost-pets-gates`: banco, armazenamento, API e web `healthy`; `health` 200 em `:3001/health` e `:3000/`; `down` ok; volume `lost-pets-gates_banco` removido e confirmado ausente; sem contêineres `gates` restantes. Cópia do health em `docs/specs/autenticacao/qa/health-revalidacao.log` |
| G9 segurança | verde | `.wf/logs/security.log` | gitleaks sobre o histórico (2.49 MB): nenhum vazamento |

### Observações (sem BUG)

- BUG-19 não tem teste automatizado. Esta revalidação confirma só os gates; o comportamento corrigido no Perfil (mensagem na falha por estouro de tempo) não foi conferido no navegador aqui.
- Os contêineres e o volume `lost-pets_banco` do usuário não foram tocados. Os `lost-pets-*-1` seguem parados, como antes.
- `plano-de-testes.md`, seção "Como rodar", ainda diz "263" e "56"; a execução deu 266 e 58. Defasagem de texto, não falha.
- O `up` reaponta as tags `lost-pets-api` e `lost-pets-web` (fixadas em `compose.yaml`) para a imagem nova, como na revalidação anterior.

## G8 no navegador: BUG-19 e fluxo crítico 3

- **Data:** 2026-12-25
- **SHA testado:** `3445197`, no projeto `lost-pets-gates`, em 390 e 1440 px.
- **Alcance:** nome, senha (definir e trocar) e saída (daqui e de todos) no Perfil, com a API congelada (12 s de ociosidade antes do clique) e parada; fluxo 3 feito por roteiro Playwright no sistema no ar. Os E2E não foram repetidos (58 passaram no mesmo SHA, no bloco acima).

| gate | status | evidência | resumo |
|---|---|---|---|
| G8a fluxos e estados | verde | `qa/revalidacao-bug19.log` | BUG-19 verificado: com a API congelada, nenhuma seção afirma que nada mudou; a ação é gravada depois de solta, e "Tentar de novo" leva ao resultado certo. Fluxo 3 ok |
| G8b visual | verde | `qa/revalidacao-bug19-*.png` | avisos sem estouro horizontal (medido) e sem quebra nas capturas conferidas (amostra) |
| G8c saúde | verde | `qa/revalidacao-bug19.log` | sem erro de console nem resposta 4xx/5xx no navegador; no fluxo 3, senha e e-mail fora dos logs do web, e e-mail fora da lista pública. Teclado e foco não foram repetidos |

Observações (sem BUG):

- "Tentar de novo" depois da ação gravada: nome "Nome alterado"; senha definida "Senha definida"; troca com a atual "A senha atual não foi aceita", com a explicação de que a atual agora é a nova, e "Confirme que é você" diz "Pode ser que a senha nova já tenha sido gravada"; saídas levam a Entrar com "Você saiu deste aparelho" ou "de todos os aparelhos".
- Com a API parada, a tela em geral diz que nada mudou, e nada mudou. Em duas das dez tentativas (nome e "Sair", 1440 px, 5,5 s) saiu o aviso de falta de confirmação: é o texto cauteloso, sem afirmação falsa.
- Os erros "FALHOU NO ROTEIRO" no log são do roteiro (o botão "Não lembro a senha atual" dá lugar ao do Google depois da recusa); o passo foi refeito no bloco final do log.

Ao fim, `lost-pets-gates-api-1` ficou ativa e saudável.
