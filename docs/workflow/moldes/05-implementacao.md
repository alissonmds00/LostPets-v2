# Molde 05 — Implementação com subagents (`implement-spec`)

| | |
|---|---|
| **Como invocar** | Em uma **sessão nova** (depois do `/clear` do Molde 04), rode `/model sonnet` e `/effort medium`. Depois digite `/implement-spec` e cole o prompt abaixo como argumento. |
| **Sessão** | "Sessão B", que é só de orquestração. O orquestrador não lê código: ele gerencia o grafo de tickets e integra os merges. |
| **Modelo · esforço** | Orquestrador: `sonnet` · `medium`. Implementadores: `wf-implementador` em sonnet · medium, e em **opus** (sobrescrito na invocação) para tickets de `complexidade: alta`. Correções do code review: `wf-corretor` em sonnet · high. |
| **Por quê** | Orquestrar é procedimental e acumula muitos resultados de ferramentas, então o modelo mais barato que dá conta é o certo. Tickets pequenos e bem especificados são o ponto forte do Sonnet. Além disso, subagents implícitos (sem modelo definido) herdam o modelo da sessão, e com sonnet aqui eles não saem caros por acidente. |
| **Quando compactar** | O orquestrador grava o status de cada ticket no `ESTADO.md` a cada merge. Se `/context` passar de ~70% no meio da execução, rode a instrução de compactação abaixo e continue. Ao terminar, rode `/rename {{slug_da_feature}}-implementacao` e `/clear`. |
| **Entradas** | `ESTADO.md`, a spec, os tickets, `plano-de-testes.md` e o protótipo. |
| **Saídas** | A branch `{{branch_integracao}}` com um commit por ticket, os tickets resolvidos, `bugs.md` (se sobrar algo do code review) e `ESTADO.md`. |

## Variáveis

| Variável | O que preencher | Exemplo |
|---|---|---|
| `{{dir_feature}}` | Igual aos moldes anteriores | — |
| `{{slug_da_feature}}` | Igual aos moldes anteriores (usado no `/rename`) | — |
| `{{caminho_do_spec}}` | Está no `ESTADO.md` | — |
| `{{dir_tickets}}` | Está no `ESTADO.md` | `.scratch/reserva-armarios/issues/` |
| `{{branch_base}}` | Branch principal | `main` |
| `{{branch_integracao}}` | Branch da feature | `feat/reserva-armarios` |
| `{{ticket_atual}}` | Só no modo B: caminho ou número do ticket | `.scratch/reserva-armarios/issues/03-cancelar-reserva.md` |

> ⚑ **DECISÃO PADRÃO (D8): um commit Conventional Commits por ticket, via rebase + squash na worktree.** O `implement-spec` original faz merge da ponta da integração na branch do ticket para o merge final ser fast-forward. Aqui, o implementador faz rebase na ponta e squash em um único commit, o que chega ao mesmo fast-forward sem commits de merge. **Motivo:** histórico linear e semântico, com um commit por ticket, que viabiliza o rebase merge do PR (D10) e um changelog legível. **Alternativa não escolhida:** aceitar os commits de merge e fazer squash merge no PR (mais simples, mas a granularidade por ticket se perde na `main`). Se a skill insistir em merge, deixe: o Molde 08 detecta commits de merge e cai para o squash automaticamente.

> ⚑ **DECISÃO PADRÃO (D9): o PR só nasce no Molde 08.** **Motivo:** os gates rodam localmente na etapa 06, e um PR aberto cedo dispararia a CI a cada ticket integrado. **Alternativa não escolhida:** abrir um PR em rascunho depois do primeiro merge, que dá feedback de CI contínuo em troca de mais minutos de CI e mais ruído.

## Prompt — Modo A (padrão, paralelo)

```text
Implemente a spec {{caminho_do_spec}} usando os tickets em {{dir_tickets}}. Estado e caminhos: {{dir_feature}}/ESTADO.md.
Branch de integração: {{branch_integracao}}. Se ela não existir, crie a partir de {{branch_base}}.

DESPACHO
- Use o subagent wf-implementador para cada ticket. Nos tickets marcados com "complexidade: alta", use o mesmo subagent com model opus na invocação.
- Passe ponteiros (caminho do ticket, da spec, do plano de testes, da tela do protótipo e do ESTADO.md) em vez de resumos colados.
- Respeite os bloqueios e calcule o frontier pelos merges na branch de integração, não pelo status do tracker.
- Não rode em paralelo dois tickets que listem o mesmo arquivo compartilhado, mesmo que não haja bloqueio declarado entre eles. Motivo: evita conflito de merge e retrabalho.

PRONTO, PARA CADA TICKET
- Os testes do ticket saíram do skip e passam, e a suíte afetada está verde.
- Existe exatamente um commit Conventional Commits sobre a ponta da integração, com rodapés "Refs: <ticket>" e "CA: CA-xx".
- Depois de cada merge, a linha do ticket foi atualizada no ESTADO.md. Esse é o checkpoint caso a sessão precise ser compactada.

AO FINAL
- Rode o code-review uma única vez, sobre a branch de integração inteira (rodar no meio marca os tickets ainda não construídos como falha).
- Mande os achados para o subagent wf-corretor, em no máximo 2 rodadas. O que sobrar vira item em {{dir_feature}}/bugs.md.
- Não abra PR; isso é da etapa 08.
- Atualize o ESTADO.md (etapa 05) e responda em até 15 linhas: tickets concluídos, tickets com falha e pendências.
```

## Prompt — Modo B (um ticket por vez, com `/implement`)

Use quando o seu ambiente não roda subagents em background com worktrees, quando os tickets forem muito acoplados ou para depurar um ticket problemático. Repita para cada ticket: `/clear`, depois `/implement` com o prompt abaixo. Use `sonnet` · `medium`, ou `opus` · `medium` nos tickets de complexidade alta.

```text
Implemente o ticket {{ticket_atual}} da spec {{caminho_do_spec}}. Estado: {{dir_feature}}/ESTADO.md. Branch: {{branch_integracao}}.
Leia só o ticket, os CAs que ele cita, os testes que ele deve ativar e os arquivos que ele lista.
Pronto significa: os testes do ticket fora do skip e passando, a suíte afetada verde e um único commit Conventional Commits com "Refs: <ticket>" e "CA: CA-xx".
Siga a Política de testes do CLAUDE.md. Fora do escopo: não faça, só liste.
Ao terminar, atualize a linha do ticket no ESTADO.md e responda em até 8 linhas.
```

## Instrução de compactação (orquestrador, se passar de ~70%)

```text
/compact Preserve: branch de integração e SHA atual, tickets integrados, em andamento, com falha e bloqueados (com motivo), e o caminho do ESTADO.md. Descarte: relatórios completos dos implementadores, saídas de testes e diffs.
```

## Cuidados conhecidos

- **Testes que somem na worktree:** fixtures ignoradas pelo git, `.env` e bancos locais não existem nas worktrees, e os testes que dependem deles podem ser pulados em silêncio. O `wf-implementador` reporta testes pulados sem marcação de pendente. Rode essas verificações no checkout principal.
- **Contagem de bloqueios no tracker:** ela só cai quando o bloqueador fecha, o que normalmente acontece no merge do PR. Por isso o frontier é calculado pelos merges na integração.
