# Molde 07 — Correção de bugs (com reprodução e verificação via Playwright)

| | |
|---|---|
| **Como invocar** | Na mesma Sessão C do Molde 06, rode `/effort medium` e cole o prompt abaixo. Também dá para começar em uma sessão nova, já que `bugs.md` e `relatorio-gates.md` estão gravados. |
| **Sessão** | Continua a Sessão C. Ao terminar, rode `/rename {{slug_da_feature}}-verificacao` e `/clear`. |
| **Modelo · esforço** | Principal: `sonnet` · `medium` (agrupa bugs e decide a ordem). `wf-corretor`: sonnet · high. `wf-qa-frontend`: sonnet · medium. `wf-gates`: haiku · medium. |
| **Por quê** | Corrigir bug em código existente é exatamente o caso em que a documentação do Claude Code recomenda esforço alto: a verificação importa e os casos de borda são prováveis. Reproduzir antes de corrigir evita "correções" que não atacam a causa. |
| **Quando compactar** | Cada rodada grava o status dos bugs em `bugs.md`. Se `/context` passar de ~70%, use a instrução de compactação abaixo. |
| **Entradas** | `bugs.md`, `relatorio-gates.md`, os tickets de origem e a spec. |
| **Saídas** | Commits `fix(...)` na integração, `bugs.md` atualizado, `relatorio-gates.md` revalidado e `ESTADO.md`. |

## Variáveis

| Variável | O que preencher |
|---|---|
| `{{dir_feature}}` | Igual aos moldes anteriores |
| `{{slug_da_feature}}` | Igual aos moldes anteriores (usado no `/rename`) |
| `{{branch_integracao}}` | Igual ao Molde 05 |
| `{{url_app_local}}` | Igual ao Molde 06 |

> ⚑ **DECISÃO PADRÃO (D12): corretores em sequência.** Um `wf-corretor` por vez, trabalhando direto no checkout da integração. **Motivo:** dois agentes commitando no mesmo checkout disputam o índice do git, e bugs da mesma área tendem a tocar os mesmos arquivos. **Alternativa não escolhida:** corretores em paralelo, cada um na sua worktree. É mais rápido quando os conjuntos de arquivos são disjuntos, mas exige integrar os resultados depois. O prompt permite esse modo só com conjuntos disjuntos.

> ⚑ **DECISÃO PADRÃO (D13): no máximo 3 rodadas de correção.** O `implement-spec` não define quando o ciclo de correção para. **Motivo:** um loop sem fim queima tokens, e um bug que resiste a 3 rodadas costuma ser problema de spec ou de arquitetura, não de código. **Alternativas não escolhidas:** sem limite (arriscado) ou 1 rodada (curto demais para bugs encadeados).

## Prompt

```text
Etapa 07: corrigir os bugs abertos em {{dir_feature}}/bugs.md na branch {{branch_integracao}}.

1. Agrupe os bugs por área e pelos arquivos que provavelmente envolvem. Ordene por severidade e depois por dependência entre eles.
2. Para cada grupo, despache o wf-corretor, um por vez. Paralelo só se os conjuntos de arquivos forem disjuntos e cada corretor estiver em worktree própria. Passe os IDs dos bugs e os caminhos de bugs.md, relatorio-gates.md, do ticket de origem e da spec.
   O corretor precisa: reproduzir antes de corrigir (teste falhando no backend, script Playwright na UI); corrigir a causa raiz; adicionar teste de regressão só quando o bug escapou de um teste que a Política de testes do CLAUDE.md exigiria; e fazer um commit "fix(escopo): ..." com o rodapé "Refs: BUG-xx".
3. Para bugs de frontend, depois da correção, despache o wf-qa-frontend em {{url_app_local}} só para os fluxos afetados, para confirmar no navegador com Playwright.
4. Rode o wf-gates de novo só nos blocos afetados por cada rodada. Antes de encerrar, rode uma vez completa.
5. Limite de 3 rodadas. Se um bug persistir, pare, marque-o como "bloqueado" em bugs.md com o diagnóstico e me pergunte como seguir.
6. Atualize o bugs.md (status e commit de cada bug) e o ESTADO.md (etapa 07). Responda em até 10 linhas: bugs corrigidos, bugs bloqueados e o estado dos gates.
```

## Instrução de compactação (se passar de ~70%)

```text
/compact Preserve: rodada atual (1, 2 ou 3), status de cada BUG-xx com o SHA da correção, bugs bloqueados com diagnóstico, gates ainda vermelhos e o caminho do ESTADO.md. Descarte: logs, saídas de testes, snapshots do navegador e diffs.
```
