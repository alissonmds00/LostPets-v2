# Guia de uso do workflow

Este guia explica a ordem de execução dos moldes, onde trocar modelo e esforço, onde compactar ou limpar a sessão e como evitar desperdício de tokens. As regras de cada etapa vivem nos próprios moldes e subagents; aqui fica só o que conecta tudo.

---

## 1. O que vem no kit

```text
.claude/
  agents/                      9 subagents (wf-*), cada um com model e effort
  skills/sincronizar-docs/     skill que cria e atualiza CLAUDE.md e README.md
    templates/                 CLAUDE.md.tpl e README.md.tpl
docs/
  adr/_modelo-adr.md           modelo de ADR (escolhas, opções, tradeoffs, "Para aprender")
  adr/README.md                índice de ADRs + registro leve
  workflow/GUIA.md             este guia
  workflow/moldes/01..08       um molde de prompt por etapa
  workflow/templates/ESTADO.md checkpoint de cada feature
```

**Fonte canônica de cada regra**, para que nada seja escrito duas vezes:

| Regra | Dono | Quem só aponta para ela |
|---|---|---|
| Política de testes, comandos, convenção de commits | `CLAUDE.md` (gerado pela skill a partir do template) | moldes e subagents |
| O que fazer em cada etapa | o molde da etapa | este guia |
| Como cada papel trabalha e o formato da resposta | o arquivo do subagent | os moldes |
| Estado da feature | `docs/specs/<slug>/ESTADO.md` | todas as sessões |
| Decisões de arquitetura | `docs/adr/` | `CLAUDE.md`, `README.md`, spec |

> ⚑ **DECISÃO PADRÃO (D1): subagents em `.claude/agents/`, não em `.claude/subagents/`.** O Claude Code só carrega subagents de projeto da pasta `.claude/agents/` (com varredura recursiva). Uma pasta `.claude/subagents/` seria ignorada em silêncio. **Alternativa não escolhida:** manter `.claude/subagents/` como você pediu. Só faria sentido se você usar outra ferramenta que leia essa pasta; nesse caso, mantenha uma cópia lá também.

---

## 2. Instalação (uma vez)

1. **Copie** `.claude/` e `docs/` para a raiz do seu repositório (ou para `~/.claude/` no caso dos agents e da skill, se quiser usá-los em todos os projetos).
2. **Skills externas** usadas pelos moldes:
   - Matt Pocock (`grill-with-docs`, `to-spec`, `to-tickets`, `implement-spec`, `implement`, `tdd`, `code-review`): `npx skills@latest add mattpocock/skills`
   - Configure o tracker uma vez por repositório com `/setup-matt-pocock-skills` e escolha o **tracker local em markdown** (D2, detalhada no Molde 02).
   - Impeccable: `/plugin marketplace add pbakaus/impeccable` e depois `/plugin install impeccable@impeccable`
   - Playwright CLI: `npm install -g @playwright/cli@latest` e, no repositório, `playwright-cli install --skills`
3. **GitHub CLI** autenticado (`gh auth status`), para o Molde 08.
4. Adicione `.wf/` ao `.gitignore` (é onde ficam os logs dos gates).
5. Confirme que a variável `CLAUDE_CODE_EFFORT_LEVEL` **não** está definida no seu ambiente. Ela sobrescreve o `effort` de todos os subagents (veja a seção 5).

> ⚑ **DECISÃO PADRÃO (D11): Playwright CLI no lugar do Playwright MCP.** A CLI grava snapshots e capturas em disco e o agente lê só o que precisa. Há medições publicadas indicando um consumo de tokens bem menor que o do MCP, mas também há testes recentes que encontraram consumo parecido depois de mudanças no MCP. **Motivo:** no pior caso empata, e a CLI evita carregar esquemas de ferramentas. **Alternativa não escolhida:** `claude mcp add playwright npx @playwright/mcp@latest`, que funciona em ambientes sem shell e permite inspeção de DOM mais rica. Se você já usa o MCP e está satisfeito, troque "skill playwright-cli" por "ferramentas do Playwright MCP" no `wf-qa-frontend` e no `wf-corretor`.

---

## 3. Ordem de execução e fronteiras de sessão

A ordem das etapas é obrigatória. As linhas `/clear` marcam onde a sessão termina.

```text
SESSÃO A · opus ───────────────────────────────────────────────────────────
  01 /grill-with-docs ─► 02 /to-spec ─► 03 protótipo + testes ─► 04 /to-tickets
     effort high          effort medium   (subagents)             effort medium
                                                                  /rename + /clear
SESSÃO B · sonnet medium ──────────────────────────────────────────────────
  05 /implement-spec   (wf-implementador × N em worktrees; wf-corretor no fim)
                                                                  /rename + /clear
SESSÃO C · sonnet low → medium ────────────────────────────────────────────
  06 gates + Playwright ─► 07 correção (até 3 rodadas)   [pula o 07 se tudo verde]
                                                                  /rename + /clear
SESSÃO D · sonnet low ─────────────────────────────────────────────────────
  08 PR + merge (confirmação humana)
```

**Por que a Sessão A é uma só:** o `to-spec` sintetiza a spec do entendimento construído na entrevista, e o `to-tickets` fatia melhor com a spec ainda no contexto. A etapa 03 roda em subagents justamente para não quebrar essa continuidade (D4, detalhada no Molde 03).

**Por que as outras começam do zero:** a partir da etapa 04, tudo o que importa está em arquivos (`ESTADO.md`, spec, tickets, plano de testes, relatórios). Uma sessão nova lê só o que precisa, em vez de arrastar milhares de tokens de entrevista em cada requisição.

### Tabela-mestre

| Etapa | Molde | Como invocar | Sessão | Principal (modelo · esforço) | Subagents (modelo · esforço) | Ao terminar |
|---|---|---|---|---|---|---|
| 01 Descoberta | `01-descoberta.md` | `/grill-with-docs` + prompt | A (nova) | opus · high | wf-explorador (haiku · low) | segue na sessão; `/effort medium` |
| 02 Spec | `02-spec.md` | `/to-spec` + prompt | A | opus · medium | — | segue na sessão |
| 03 Protótipo e testes | `03-prototipo-e-testes.md` | mensagem normal | A | opus · medium | wf-prototipista (opus · medium), wf-designer-testes (sonnet · high) | segue na sessão |
| 04 Tickets | `04-tickets.md` | `/to-tickets` + prompt | A | opus · medium | wf-auditor-tickets (sonnet · medium) | `/rename`, `/clear` |
| 05 Implementação | `05-implementacao.md` | `/implement-spec` + prompt | B (nova) | sonnet · medium | wf-implementador (sonnet · medium; opus nos tickets de complexidade alta), wf-corretor (sonnet · high) | `/rename`, `/clear` |
| 06 Gates e testes | `06-gates-e-testes.md` | mensagem normal | C (nova) | sonnet · low | wf-gates (haiku · medium), wf-qa-frontend (sonnet · medium) | 07 se houver bugs; senão `/clear` |
| 07 Correção | `07-correcao-bugs.md` | mensagem normal | C | sonnet · medium | wf-corretor (sonnet · high), wf-qa-frontend, wf-gates | `/rename`, `/clear` |
| 08 PR e merge | `08-pr-e-merge.md` | mensagem normal | D (nova) | sonnet · low | wf-release (haiku · medium) | `/clear` |

### Subagents implícitos

Skills de terceiros podem despachar subagents sem modelo definido. Pela ordem de precedência do Claude Code (modelo passado na invocação → `model` do frontmatter → `CLAUDE_CODE_SUBAGENT_MODEL` → modelo da sessão), esses subagents **herdam o modelo da sessão**. Isso explica as escolhas da tabela:

| Subagent implícito | Onde aparece | O que o kit faz |
|---|---|---|
| Exploração do repositório do `grill-with-docs` | Etapa 01 | O molde manda delegar ao `wf-explorador` (haiku) em vez de explorar com opus |
| Implementador do `implement-spec` | Etapa 05 | O molde manda usar o `wf-implementador` |
| Subagent de correção do `code-review` | Etapa 05 | O molde manda usar o `wf-corretor` |
| Qualquer outro sem definição | Etapas 05 a 08 | Herda sonnet da sessão, um padrão seguro e barato |

---

## 4. Variáveis dos moldes

| Variável | Significado | Onde obter |
|---|---|---|
| `{{nome_da_feature}}` | Nome legível | você define no 01 |
| `{{slug_da_feature}}` | kebab-case, usado em pastas e branches | você define no 01 |
| `{{dir_feature}}` | Pasta dos artefatos (padrão `docs/specs/{{slug_da_feature}}`) | você define no 01 |
| `{{ideia_bruta}}`, `{{restricoes_conhecidas}}` | Entrada da descoberta | você |
| `{{tem_frontend}}` | `sim` ou `não` | você |
| `{{caminho_do_spec}}` | Onde a spec foi publicada | `ESTADO.md` (a partir do 02) |
| `{{dir_prototipo}}` | Pasta do protótipo no código do frontend | você define no 03 |
| `{{dir_tickets}}` | Onde estão os tickets | `ESTADO.md` (a partir do 04) |
| `{{ticket_atual}}` | Ticket do modo sequencial | tabela de tickets do `ESTADO.md` |
| `{{branch_base}}`, `{{branch_integracao}}` | Ex.: `main` e `feat/{{slug_da_feature}}` | você define no 05 |
| `{{url_app_local}}` | URL da aplicação rodando localmente | comando `dev` ou `up` do `CLAUDE.md` |

Dica: depois do Molde 01, quase todas as variáveis estão no `ESTADO.md`. Se preferir, troque os valores fixos dos moldes 05 a 08 por "veja o ESTADO.md em {{dir_feature}}" e preencha uma variável só.

---

## 5. Onde trocar modelo e esforço

| Onde | Como | Quando usar |
|---|---|---|
| Sessão principal | `/model opus`, `/model sonnet`, `/model haiku`; `/effort low`, `medium`, `high`, `xhigh` ou `max` | No início de cada sessão e entre as etapas 01 → 02 (esforço) |
| No seletor do `/model` ou do `/effort` | `Enter` salva como padrão; `s` aplica só à sessão atual | Use `s` para não mudar o padrão de todas as sessões |
| Ao abrir o Claude Code | `claude --model sonnet --effort medium` | Começar a Sessão B, C ou D já configurada |
| Subagent (permanente) | `model:` e `effort:` no frontmatter de `.claude/agents/wf-*.md` | Calibrar o kit ao seu orçamento |
| Subagent (só uma chamada) | Peça na delegação "use o wf-implementador com model opus" | Tickets de complexidade alta |

**Cuidados:**

- **Não troque de modelo no meio de uma sessão longa.** O cache de prompt é por modelo, então trocar faz o histórico inteiro ser reprocessado sem cache. Na Sessão A, varie só o esforço. A mesma lógica explica por que a skill `sincronizar-docs` não fixa modelo (D17).
- **`CLAUDE_CODE_EFFORT_LEVEL` sobrescreve o `effort` de todos os subagents.** Com ela definida, a calibração do kit deixa de valer.
- **`effortLevel` no `settings.json` não aceita `max`.** Use `/effort max` na sessão, se precisar.
- **`opusplan`** (opus no modo plan, sonnet na execução) é uma alternativa para quem planeja com Shift+Tab, mas este workflow já separa planejamento e execução por sessão.

### Por que cada modelo

| Modelo | Onde está no kit | Motivo |
|---|---|---|
| `opus` | Sessão A, protótipo, tickets de complexidade alta | Julgamento, tradeoffs, gosto visual: etapas cujo erro se propaga para todo o resto |
| `sonnet` | Orquestração, implementação, testes, QA, correção | Tarefas bem delimitadas; melhor relação custo/qualidade para código com spec clara |
| `haiku` | Exploração, gates, release | Tarefas mecânicas: ler, rodar comandos, filtrar saída, formatar mensagens |
| `fable` | Não usado por padrão | Tier acima do Opus e mais caro. Reserve para um problema excepcional (por exemplo, um bug que resistiu às 3 rodadas do Molde 07) |

**Esforço:** `medium` é o padrão dos modelos 5.5 e serve para trabalho com escopo claro. `high` entra onde a verificação importa ou casos de borda são prováveis (entrevista, desenho de testes, correção de bugs). `low` serve para consolidar relatórios. `xhigh` e `max` não aparecem por padrão: a própria documentação avisa sobre retornos decrescentes e excesso de raciocínio.

> ⚑ **DECISÃO PADRÃO (D16): Fable fora do padrão.** **Alternativa não escolhida:** Fable na entrevista ou no protótipo. Pode render decisões melhores em domínios muito complexos, mas o custo multiplica em etapas com muitos turnos.

---

## 6. Quando compactar e quando limpar

**Regra geral:** prefira `/clear` nas fronteiras de etapa e deixe `/compact` para quando você precisa de continuidade no meio de uma sessão.

- `/clear` não custa nada e é seguro porque o estado está em arquivos.
- `/compact` é, ele mesmo, uma requisição grande (ele lê a conversa que vai resumir), e todo resumo perde nuance.

| Momento | Ação | Pré-condição |
|---|---|---|
| Durante 01 → 04 | Não compactar | Só em emergência (acima de ~60%), com a instrução do Molde 01, depois de gravar o `descoberta.md` |
| Fim do 04 | `/rename <slug>-planejamento` + `/clear` | Tickets publicados e auditados, `ESTADO.md` atualizado |
| Durante o 05 | `/compact` com a instrução do Molde 05, se passar de ~70% | `ESTADO.md` com o status de cada ticket |
| Fim do 05 | `/rename <slug>-implementacao` + `/clear` | `ESTADO.md` atualizado |
| 06 → 07 | Continuar na mesma sessão | — |
| Fim do 07 (ou do 06 sem bugs) | `/rename <slug>-verificacao` + `/clear` | `bugs.md` e `relatorio-gates.md` atualizados |
| Fim do 08 | `/clear` | Merge feito |

- **Compactação automática:** o `CLAUDE.md` gerado tem a seção "Instruções de compactação", que diz ao resumo automático o que preservar.
- **Monitoramento:** use `/context` para ver o que ocupa a janela e `/usage` para ver o consumo e as recomendações de economia.
- **Pausas:** depois de uma pausa maior que o tempo de vida do cache, a próxima mensagem reprocessa o contexto inteiro. Se for parar por muito tempo, termine a etapa, atualize o `ESTADO.md` e use `/clear`, para retomar em uma sessão enxuta.
- **Retomar uma sessão:** `/resume`. O `/rename` antes do `/clear` serve para isso.

---

## 7. Como evitar desperdício de tokens

1. **Estado em arquivo, ponteiro no prompt.** Toda sessão nova começa pelo `ESTADO.md`. Os moldes passam caminhos aos subagents, nunca conteúdo colado.
2. **Saída verbosa fica nos subagents:** exploração, testes, navegador e CI. Cada subagent tem um limite de linhas na resposta, definido no arquivo dele.
3. **O modelo certo para cada tarefa, e o mesmo modelo dentro de uma sessão** (seção 5).
4. **`CLAUDE.md` com no máximo 150 linhas**, porque ele entra em toda sessão e em todo subagent. Detalhes vão para documentos e skills, que só carregam quando são usados.
5. **Tickets pequenos** (D7) significam contextos de implementador pequenos. Cada implementador lê só o seu ticket e os CAs que ele cita.
6. **Gates baratos primeiro**, parando no primeiro bloco que falhar, e logs longos gravados em arquivo (`.wf/logs/`).
7. **Ciclos de correção com limite** (2 no code review, 3 no Molde 07, D13).
8. **MCP enxuto:** desative em `/mcp` os servidores que não está usando e prefira CLIs (`gh`, `playwright-cli`).
9. **Prompts específicos:** os moldes já delimitam escopo, entradas e formato da resposta. Evite pedidos genéricos como "melhore o código".
10. **Opcional:** um hook `PreToolUse` que corta a saída dos testes. A documentação de custos do Claude Code traz um exemplo que mantém só as últimas 100 linhas.
11. **Opcional:** `maxTurns` no frontmatter dos subagents haiku, como teto contra loops. Calibre depois de algumas execuções; um teto baixo demais interrompe trabalho legítimo.

---

## 8. Variações

| Situação | Ajuste |
|---|---|
| Só backend | `{{tem_frontend}} = não`: pule o `PRODUCT.md`, o `wf-prototipista`, o G8 e o `wf-qa-frontend` |
| Mudança pequena (cabe em uma sessão) | 01 → `/implement` direto contra o `descoberta.md` → 06 → 08. Sem spec, sem tickets e sem implementação paralela |
| Orçamento apertado | Protótipo em sonnet · high; orquestrador e implementadores seguem em sonnet. Não rebaixe a entrevista: erros ali custam mais caro depois |
| Ambiente sem worktrees ou subagents em background | Molde 05, modo B (sequencial) |
| Time usando GitHub Issues | Configure o tracker GitHub no `setup-matt-pocock-skills` e use números de issue em `{{caminho_do_spec}}` e `{{dir_tickets}}` |

---

## 9. Índice das decisões padrão

Cada decisão está detalhada, com alternativas e motivo, no artefato indicado. Procure por "⚑ DECISÃO PADRÃO" para encontrar todas.

| ID | Decisão | Detalhes em |
|---|---|---|
| D1 | Subagents em `.claude/agents/` | este guia, §1 |
| D2 | Tracker local em markdown | Molde 02 |
| D3 | Checkpoints `descoberta.md` e `ESTADO.md` | Molde 01 |
| D4 | Protótipo e testes em subagents entre a spec e os tickets | Molde 03 |
| D5 | Protótipo na stack real, com mocks | `wf-prototipista` |
| D6 | Testes de aceitação como esqueletos pendentes por CA | `wf-designer-testes` |
| D7 | Ticket de até ~300 linhas, ~8 arquivos e 1 a 3 CAs | Molde 04 |
| D8 | Um commit por ticket (rebase + squash) | Molde 05 |
| D9 | PR só na etapa 08 | Molde 05 |
| D10 | Rebase merge, com squash como alternativa de segurança | Molde 08 |
| D11 | Playwright CLI no lugar do MCP | este guia, §2 |
| D12 | Corretores em sequência | Molde 07 |
| D13 | No máximo 3 rodadas de correção | Molde 07 |
| D14 | ADR em dois níveis (completo + registro leve) | `docs/adr/README.md` |
| D15 | WCAG 2.2 AA por padrão | Molde 01 |
| D16 | Fable fora do padrão | este guia, §5 |
| D17 | Skill `sincronizar-docs` inline, herdando o modelo | `SKILL.md` da skill |
| D18 | Merge só com confirmação humana | Molde 08 |
| D19 | Gate de segurança opcional | Molde 06 |

---

## 10. Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| Subagent `wf-*` não aparece | Pasta errada ou YAML inválido no frontmatter | Confirme `.claude/agents/` e rode `/agents` para listar |
| "Skill não encontrada" ao rodar `/grill-with-docs` | Skills do Matt Pocock não instaladas no projeto | `npx skills@latest add mattpocock/skills` |
| `implement-spec` para logo no início | Tracker não configurado | `/setup-matt-pocock-skills` |
| Esforço dos subagents ignorado | `CLAUDE_CODE_EFFORT_LEVEL` definido | Remova a variável do ambiente |
| Testes verdes na worktree e vermelhos no checkout principal | Fixtures ou `.env` ignorados pelo git | Rode esses testes no checkout principal (o `wf-implementador` reporta testes pulados) |
| Conflito de merge entre tickets | Arquivo compartilhado sem bloqueio | Adicione o bloqueio no ticket e reexecute; o `wf-auditor-tickets` deveria ter apontado |
| `impeccable` reclama de contexto | Falta o `PRODUCT.md` | `/impeccable init` na sessão principal |
| O PR não aceita rebase merge | Há commits de merge na branch | Use `--squash` (o Molde 08 já faz isso automaticamente) |
