# Relatório de gates: contato-auditoria (2026-12-31)

| Gate | Resultado |
|---|---|
| lint, typecheck, build | verdes |
| test:unit | API 54, web 66 |
| test:integration | 855 passaram, nenhum pulado (antes dos tickets 119 e 120, que não mudam a API) |
| test:e2e | 96 passaram, com Node 24 |
| up, health, down | verdes |
| security (gitleaks) | sem vazamentos |
| testes pendentes da feature | nenhum |

## Carga (RNF-31, ticket 119)

i5-14600K, 20 CPUs lógicas, 16 GB, Windows 10.0.26300, Node 24.24.0; 10 mil anúncios, 10 conexões por 30 s. Limite: 300 ms.

| Cenário | Pedidos | p95 |
|---|---|---|
| Pedir o contato (pedidos novos) | 883 | 63,1 ms |
| Quem pediu, primeira parte | 935 | 37,6 ms |
| Quem pediu, partes seguintes | 923 | 37,1 ms |

Os cenários antigos passaram (p95 geral 64,9 ms). Nenhuma consulta nova lê a tabela de pedidos inteira.

## Navegador (390 e 1440 px)

Teste temporário do Playwright, não commitado: termos sem o aceite, pedindo, toque duplo, liberado, falha na cópia e no pedido, limite, outra conta, inexistente, lista com "Ver mais" e falha, lista que não carregou, cursor inválido, anúncio fora do ar, alertas, sem pedidos, sem a contagem e texto dos termos. Sem rolagem lateral e sem botão com menos de 44 px.

Não conferido: leitor de tela, contraste medido e a revisão do RNF-34. O formulário de publicação sem o aviso antigo foi conferido só por busca no código.

## Depois do code-review

Typecheck, lint, unitários (API 54, web 71), integração de contato (134) e os 6 E2E de contato verdes.

## Ambiente

O Node local é 22.16.0; o projeto pede 24. Com o 22, `pnpm run carga` falha, e os E2E foram rodados com `npx -p node@24`.
