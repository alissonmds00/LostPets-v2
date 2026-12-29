# Relatório de gates: Endereço por CEP

## Etapa 06 (gates e testes)

- Data: 2026-12-28
- SHA testado: `4f55e0d` (branch `feat/endereco-por-cep`)
- Ambiente: clone isolado com portas trocadas (web 13000, API 13001, web sem demonstração no E2E 13002, PostgreSQL 15433, LocalStack 14566), projeto Compose `lostpets-gates`, Node 24.24.0, pnpm 12.30.1. Os contêineres `lost-pets` do usuário não foram tocados. Logs em `.wf/logs/` do clone.
- Sete alterações não commitadas no clone (portas, Compose, `package.json`, Playwright) são do ambiente, não do código testado.

| gate | status | evidência (caminho do log) | resumo |
|---|---|---|---|
| G1 lint | verde | `C:\Users\Alisson\AppData\Local\Temp\claude\s\256521577569\scratchpad\gates\.wf\logs\lint.log` | `eslint --max-warnings 0`, exit 0 |
| G2 typecheck | verde | `...\gates\.wf\logs\typecheck.log` | web e API sem erro de tipo |
| G2 build | verde | `...\gates\.wf\logs\build.log` | build do web e da API |
| G3 unitários | verde | `...\gates\.wf\logs\test-unit.log` | API 54/54; web 50/50 |
| G3 integração | verde | `...\gates\.wf\logs\test-integration.log` | 22 arquivos, 584/584, nenhum pulado; 373 s |
| G4 E2E | verde | `...\gates\.wf\logs\test-e2e.log` | 78/78 (Playwright, 5,1 min) |
| G5 rastreabilidade | verde | análise por leitura dos testes | CA-54 a CA-63 citados em nomes de testes que passaram (CA-62 só no E2E: `publicacao-fluxos.spec.ts`). Nenhum `skip('pendente: CA-')` ativo; as duas ocorrências de `pendente: CA-` são comentários |
| G6 casos de borda | verde | análise por leitura + relatório de G3/G4 | itens do checklist cobertos por `it.each` e testes nomeados que passaram (7/9 dígitos, letras, vazio, ausente, ViaCEP em 4 falhas, limite e simultâneas, Noronha, carga repetida, tabela cheia). Conferência item a item feita por palavras-chave, não exaustiva |
| G7 up + health | verde | `...\gates\.wf\logs\up.log`, `health.log` | `up` exit 0 (web e armazenamento healthy); `health`: API `/health` 200 e web `/` 200. Pilha **mantida no ar** em localhost:13000 para a verificação de navegador |
| G9 security | verde | `...\gates\.wf\logs\security.log` | gitleaks: no leaks found |

Falhas novas: nenhuma. `bugs.md` não recebeu BUG-12 em diante. BUG-07 a BUG-11 seguem adiados.

A pilha `lostpets-gates` foi derrubada, com os volumes, depois do G8.

## Etapa 06: G8, verificação no navegador

- Data: 2026-12-28. SHA `4f55e0d`, pilha `lostpets-gates` (web 13000), conta e sessão gravadas no banco dela, Chromium do Playwright 1.66.1 em 390 e 1440 px.
- E2E dos fluxos críticos: já verdes no G4 no mesmo SHA; não foram rodados de novo.
- Simulados: localização indisponível, falha de rede, "só no ViaCEP", endereço longo, CEP recusado (422 real, a partir de uma consulta alterada). Sessão, aceite e limite foram provocados no banco.

| gate | status | evidência | resumo |
|---|---|---|---|
| G8a fluxos e estados | verde com ressalva | `qa/BUG-12-*`, `qa/BUG-13-*`, `qa/BUG-14-*` | publicar por CEP, cidade e aparelho (duplo clique no CEP e na cidade: 1 anúncio), editar trocando por CEP e por cidade, manter, recarga e estados de erro funcionam; 3 bugs de severidade baixa (BUG-12 a 14) |
| G8b visual | verde com ressalva | `qa/g8b-390-*.png`, `qa/g8b-1440.png` | aderente ao protótipo e ao `DESIGN.md`, sem overflow com dado longo; único desvio novo é o BUG-12. Diferenças já decididas (BUG-05, BUG-10, cidade só texto na edição) não contam |
| G8c saúde | verde | `qa/g8c-console-e-rede.txt` | só as falhas provocadas no console e na rede; teclado, foco, rótulos, anúncios ao leitor de tela (por papéis ARIA, sem leitor real) e alvos de 44 px em ordem; CEP fora de logs, auditoria, anúncio e HTML público |

## Etapa 07: revalidação

- Data: 2026-12-29. SHA testado: `1cdb109` (branch `feat/endereco-por-cep`), depois das correções de BUG-12 (`3b3a13e`), BUG-13 (`b651c5c`) e BUG-14 (`1cdb109`).
- Ambiente: clone `C:\Users\Alisson\AppData\Local\Temp\claude\s\256521577569\scratchpad\gates` com portas trocadas (web 13000, API 13001, web sem demonstração no E2E 13002, PostgreSQL 15433, LocalStack 14566), projeto Compose `lostpets-gates`, Node 24.24.0, pnpm 12.30.1. Sete alterações de ambiente não commitadas no clone. Os contêineres `lost-pets` do usuário não foram tocados. Logs em `.wf/logs/` do clone.

| gate | status | evidência (caminho do log) | resumo |
|---|---|---|---|
| G1 lint | verde | `...\gates\.wf\logs\lint.log` | `eslint --max-warnings 0`, exit 0 |
| G2 typecheck | verde | `...\gates\.wf\logs\typecheck.log` | `pnpm -r run typecheck`, exit 0 |
| G2 build | verde | `...\gates\.wf\logs\build.log` | `pnpm -r run build`, exit 0 |
| G3 unitários | verde | `...\gates\.wf\logs\test-unit.log` | API 54/54; web 50/50 |
| G3 integração | verde | `...\gates\.wf\logs\test-integration.log` | 22 arquivos, 584/584, nenhum pulado |
| G4 E2E | verde | `...\gates\.wf\logs\test-e2e.log` | 78/78 (Playwright, 2,4 min) |
| G5 rastreabilidade | verde | leitura dos testes e do log de G3/G4 | CA-41 a CA-63 aparecem em títulos de testes que passaram (CA-62 só no E2E, `publicacao-fluxos.spec.ts`). `pendente: CA-` só nas duas linhas de comentário de `cep.test.ts` e `publicacao-por-cep.test.ts`. Nenhum `skip`/`todo` ativo |
| G6 casos de borda | verde | leitura dos títulos de `cep`, `publicacao-por-cep` e `carga-de-ceps` | itens do checklist cobertos (formatos, 400/404, falhas do ViaCEP, sessão, limite, simultâneas, 503, logs, divisa, origem, Noronha, repetição, carga). Conferência por títulos, não exaustiva |
| G7 up + health | verde | `...\gates\.wf\logs\up.log`, `health.log` | `up` exit 0 (banco, armazenamento, API e web healthy); `health`: API `/health` 200 e web `/` 200. Pilha **mantida no ar** em http://localhost:13000 |
| G9 security | verde | `...\gates\.wf\logs\security.log` | gitleaks: no leaks found |

Falhas novas: nenhuma. Nada foi acrescentado a `bugs.md` (BUG-15 não foi criado). BUG-12 a BUG-14 não reapareceram nos gates; a verificação visual deles não foi refeita aqui.
Testes instáveis: nenhum. Nenhuma reexecução foi necessária.

### Revalidação no navegador: BUG-12 a BUG-14

SHA `1cdb109`, pilha `lostpets-gates` (web 13000), 390 e 1440 px, Playwright com contas e sessões gravadas no banco de teste.

| item | status | evidência | resumo |
|---|---|---|---|
| BUG-12 | verificado | `qa/reval-BUG-12-390.png` | sem aviso antes da cidade (nem só com o estado); com a cidade, "no centro de Salvador"; trocar o estado o tira |
| BUG-13 | verificado | `qa/reval-BUG-13-390.png` | Salvador sugerida, recarga (uma ou duas), Recife no aparelho: vira Recife. Cidade escolhida à mão (Camaçari) continua, com o aviso |
| BUG-14 | verificado | `qa/reval-BUG-14-390.png` | sessão vencida e falta de aceite na sugestão levam a Entrar de novo e aos termos, com foco no aviso; na volta, a sugestão funciona |
| fluxos afetados | verde | execução local | CEP (também após recarga e só ViaCEP, este com a resposta trocada no navegador), "Não sei o CEP", aparelho (sugestão, falha e nova tentativa, permissão negada), sessão e aceite na consulta de CEP |
| saúde | verde | execução local | sem erro de console nem requisição com falha, fora a falha provocada; sem rolagem lateral nem alvo abaixo de 44 px |
| risco apontado pelo corretor | reproduzido em parte | `qa/BUG-15-cep-recarga-390.png` | cidade do CEP + recarga + aparelho: fica como escolha (BUG-15, baixa, aberto). Cidade sugerida + "Não estou perto" + recarga: não se reproduz |

Os E2E não foram repetidos (78/78 neste SHA, G4 acima). O status de BUG-12 a BUG-14 em `bugs.md` não foi alterado.

## Etapa 07: rodada 3

- Data: 2026-12-29. SHA testado: `8949d76` (branch `feat/endereco-por-cep`), com a correção do BUG-15.
- Ambiente: clone `C:\Users\Alisson\AppData\Local\Temp\claude\s\256521577569\scratchpad\gates` com portas trocadas (web 13000, API 13001, web sem demonstração no E2E 13002, PostgreSQL 15433, LocalStack 14566), projeto Compose `lostpets-gates`, Node 24.24.0, pnpm 12.30.1. Sete alterações de ambiente não commitadas no clone (portas, Compose, `package.json`, Playwright, suporte do E2E). Os contêineres `lost-pets` do usuário não foram tocados. Logs em `.wf/logs/` do clone.

| gate | status | evidência (caminho do log) | resumo |
|---|---|---|---|
| G1 lint | verde | `C:\Users\Alisson\AppData\Local\Temp\claude\s\256521577569\scratchpad\gates\.wf\logs\lint.log` | `eslint --max-warnings 0`, exit 0 |
| G2 typecheck | verde | `...\gates\.wf\logs\typecheck.log` | `pnpm -r run typecheck`, exit 0 |
| G2 build | verde | `...\gates\.wf\logs\build.log` | `pnpm -r run build`, exit 0 |
| G3 unitários | verde | `...\gates\.wf\logs\test-unit.log` | API 54/54; web 50/50 |
| G3 integração | verde | `...\gates\.wf\logs\test-integration.log` | 22 arquivos, 584/584, nenhum pulado |
| G4 E2E | verde | `...\gates\.wf\logs\test-e2e.log` | 78/78 (Playwright, 2,3 min) |
| G5 rastreabilidade | verde com ressalva | leitura dos testes e dos logs de G3/G4 | CA-41 a CA-63 aparecem em títulos de testes que passaram (CA-62 em E2E, `publicacao-fluxos.spec.ts`). `grep "pendente: CA-"` devolve 2 linhas, ambas comentários de cabeçalho (`cep.test.ts`, `publicacao-por-cep.test.ts`); nenhum `skip`/`todo` ativo |
| G6 casos de borda | verde | leitura dos títulos de `cep`, `publicacao-por-cep`, `carga-de-ceps` e `publicacao-fluxos` | itens do checklist cobertos (formatos, 400/404, falhas do ViaCEP, sessão e aceite, limite, simultâneas, 503, CEP fora dos logs, divisa, origem, Noronha, repetição, carga). Conferência por títulos e palavras-chave, não exaustiva |
| G7 up + health | verde | `...\gates\.wf\logs\up.log`, `health.log` | `up` exit 0 (banco, armazenamento, API e web healthy); `health`: API `/health` 200 e web `/` 200. Pilha **mantida no ar** em http://localhost:13000 |
| G9 security | verde | `...\gates\.wf\logs\security.log` | gitleaks: no leaks found |

Falhas novas: nenhuma. `bugs.md` não foi alterado nesta rodada (BUG-16 não foi criado). BUG-15 segue como "aberto" em `bugs.md`, apesar da correção em `8949d76`: a verificação de navegador dela não foi refeita aqui.
Testes instáveis: nenhum. Nenhuma reexecução foi necessária.

### Confirmação do BUG-15 no navegador (rodada 3)

- SHA `8949d76` (imagem web construída depois do commit), http://localhost:13000, 390 e 1440 px, ponto do aparelho em Recife, CEP `40020460`.

| gate | status | evidência | resumo |
|---|---|---|---|
| G8a BUG-15 | verificado | `qa/reval-BUG-15-390.png`, `qa/reval-BUG-15-1440.png` | CEP, recarga, aparelho: Recife/PE, bairro vazio, sem aviso. Igual sem recarregar, com duas recargas e depois de voltar ao CEP |
| G8a fluxos afetados | verde | saída dos roteiros (nas duas larguras) | Cidade escolhida na lista (Camaçari) e bairro digitado continuam ao usar o aparelho, no caminho do CEP ("Não sei o CEP") e no do aparelho, com recarga; volta ao CEP preenche Salvador e Centro e publica (`Salvador/BA`, `Centro`, origem `cep`) |

Nenhum bug novo (sem BUG-16). Sem erros de console nem respostas HTTP 4xx/5xx nos roteiros. G8b e G8c não foram refeitos. A linha do BUG-15 em `bugs.md` segue "aberto", pois a delegação pediu para não alterar bugs existentes.
