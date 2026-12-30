# Relatório de gates: Busca por raio

## Etapa 06 (gates e testes): verde, com 3 testes instáveis

- Data: 2026-12-30. SHA testado: `9a0acde` (branch `feat/busca-por-raio`).
- Ambiente: cópia isolada em `.claude/worktrees/busca-gates` com portas trocadas (web 13000, API 13001, web sem demonstração 13002, PostgreSQL 15433, LocalStack 14566), projeto Compose `lostpets-gates`, imagens próprias, Node 24.24.0, pnpm 12.30.1. As mudanças não commitadas dessa cópia são só ambiente. Nada foi gravado na pilha `lost-pets` do usuário.
- Logs em `.wf/logs/` da worktree `busca-integracao` (não versionados) (abaixo, só o nome do arquivo).

| gate | status | evidência | resumo |
|---|---|---|---|
| G1 lint | verde | `lint.log` | sem avisos |
| G2 typecheck e build | verde | `typecheck.log`, `build.log` | web e API sem erro |
| G3 unitários | verde | `test-unit.log` | API 54/54; web 66/66 |
| G3 integração | instável | `test-integration.log`, `test-integration-rerun.log` | 660/663; CA-60 (1) e CA-44 (2) estouraram 30 s e passaram na única reexecução (BUG-06) |
| G4 E2E | verde | `test-e2e.log` | 84/84 (390 e 1440 px), com os 3 fluxos de `busca-fluxos.spec.ts`; 9,7 min |
| G5 rastreabilidade | verde | leitura dos testes e dos logs | CA-64 a CA-74 em nomes de testes que passaram. `pendente: CA-` só em 3 linhas de comentário de cabeçalho; nenhum `skip`/`todo` ativo |
| G6 casos de borda | verde | leitura dos nomes dos testes | itens do checklist cobertos (400/404/503, hífen, fora do Brasil, arredondamento, centro da cidade, raio vazio, índice). Conferência por palavras-chave, não exaustiva |
| G7 up + health | verde | `up.log`, `up2.log`, `health.log`, `down.log` | `up` com 4 serviços healthy, `health` 200 em 13001 e 13000; o `down` rodou depois de o Docker ser reaberto |
| G8a, G8b, G8c navegador | verde | seção abaixo | sem bug novo |
| G9 security | verde | `security.log` | gitleaks: no leaks found |

O Docker Desktop foi encerrado às 00:35 por um pedido da CLI (`POST /app/quit` em `docker-desktop.exe.log`), logo depois do primeiro `health`; quem pediu não foi identificado. O usuário autorizou reabrir, e os gates restantes rodaram em seguida.

### Carga (fora dos gates)

`pnpm run carga` em `9a0acde` (10 mil anúncios, `carga.log`): p95 de 11,8 ms no raio de 2 km, 64,1 ms no de 50 km e 52,7 ms no geral (limite: 300 ms); consultas de raio sem Seq Scan.

## G8: verificação no navegador (SHA 9a0acde, 2026-12-30)

Pilha isolada `lostpets-gates` (web em 13000), com os exemplos do seed, em 1440 e 390 px. Os E2E (84/84 no mesmo SHA) não foram repetidos. Roteiros em `.wf/*.cjs` (não versionados).

| gate | status | evidência | resumo |
|---|---|---|---|
| G8a, fluxos | passou | `qa/navegacao.log`, `qa/rede.log`, `.wf/logs/test-e2e.log` | Aparelho, CEP e todas as falhas (negada, indisponível, demorada, imprecisa, fora do Brasil, sem conexão), raio vazio, ampliar, Brasil todo, "Ver mais" com distância, detalhe e voltar, "Limpar", `?raio=3`, cookie fora do Brasil e falha da lista se comportam como a spec pede. Duplo clique em "Perto de mim" faz 1 POST. Cancelar durante a obtenção descarta a resposta. |
| G8b, visual | passou | `qa/<estado>-1440.png` e `-390.png`, com os mesmos nomes de `prototipo/` | Sem desvio perceptível de hierarquia, espaçamento, tipografia, cores ou alinhamento. As diferenças são os dados do seed. Sem overflow em 1440, 390 e 320 px, inclusive com cidade longa. |
| G8c, saúde | passou | `qa/teclado.log`, `qa/navegacao.log` | Console e rede sem erros fora das falhas provocadas. Foco visível na ordem de Tab, fluxo operável por teclado e foco devolvido por "Trocar" e "Cancelar". CEP com rótulo, `inputmode=numeric`, `aria-invalid` e `aria-describedby`. Resultados em `role=status` e falhas em `role=alert`. Nenhum botão, campo ou link de filtro do conteúdo principal medido abaixo de 44 px de altura. Logs do web e da API sem parâmetros de local ou CEP (RNF-24). |

Bugs novos: nenhum. BUG-01 a BUG-06 não foram revalidados (não pedido).

Observações:
- Sem rede, trocar o raio leva à página de erro do navegador. Trocar o tipo faz o mesmo, por isso não foi registrado como bug desta feature.
- O seed não tem anúncio com origem `cidade`: para "centro da cidade", um anúncio foi alterado só no banco `lostpets-gates` e revertido (24 com origem `aparelho` no fim). A falha da lista foi provocada renomeando a tabela e desfazendo em seguida.
- Indisponível e demorada foram simuladas substituindo `getCurrentPosition`.
- Leitor de tela real não foi usado; o anúncio foi conferido pelos papéis no DOM.
