# Molde 03 — Protótipo de design (`impeccable`) e testes de aceitação

| | |
|---|---|
| **Como invocar** | Na **mesma sessão** do Molde 02, cole o prompt abaixo como mensagem normal (sem comando de barra). |
| **Sessão** | Continua a Sessão A. O protótipo e os testes rodam **em subagents**, de modo que o contexto principal só recebe os resumos e continua limpo para o `to-tickets`. |
| **Modelo · esforço** | Sessão principal: `opus` · `medium` (sem mudanças). Subagents: `wf-prototipista` em opus · medium, `wf-designer-testes` em sonnet · high. |
| **Por quê** | O protótipo define tokens e componentes que todo o frontend vai reutilizar, então o gosto visual do Opus compensa nessa execução única. Desenhar testes é um trabalho bem delimitado, mas pensar casos de borda pede raciocínio, por isso sonnet com esforço alto. |
| **Quando compactar** | Não compacte. Os subagents devolvem no máximo 15 linhas cada, então o contexto principal quase não cresce. |
| **Entradas** | A spec, `descoberta.md`, `PRODUCT.md`, `DESIGN.md` (se existir) e `CLAUDE.md`. |
| **Saídas** | `{{dir_feature}}/plano-de-testes.md`, esqueletos de teste pendentes, o protótipo em `{{dir_prototipo}}`, `DESIGN.md`, capturas em `{{dir_feature}}/prototipo/` e `ESTADO.md` atualizado. |

## Variáveis

| Variável | O que preencher | Exemplo |
|---|---|---|
| `{{nome_da_feature}}` | Igual aos moldes anteriores | — |
| `{{dir_feature}}` | Igual aos moldes anteriores | — |
| `{{caminho_do_spec}}` | Onde o `to-spec` publicou a spec (está no `ESTADO.md`) | `.scratch/reserva-armarios/spec.md` |
| `{{tem_frontend}}` | `sim` ou `não` | sim |
| `{{dir_prototipo}}` | Pasta do protótipo no código do frontend | `web/src/prototype/reserva-armarios` |

> ⚑ **DECISÃO PADRÃO (D4): protótipo e testes em subagents, entre `to-spec` e `to-tickets`.** O `to-tickets` funciona melhor no mesmo contexto do `to-spec`, mas a ordem obrigatória do seu fluxo coloca protótipo e testes entre os dois. Rodar o `impeccable` na sessão principal encheria o contexto de código de UI e capturas. **Motivo:** os subagents isolam esse volume e preservam a continuidade. **Alternativa não escolhida:** fazer protótipo e testes depois dos tickets. Isso economiza um passo, mas os tickets nasceriam sem tela de referência e sem testes donos, o que aumenta o retrabalho.

## Prompt

```text
Etapa 03 de {{nome_da_feature}}: protótipo de design e testes de aceitação, a partir da spec em {{caminho_do_spec}}.

Despache na mesma mensagem, em paralelo, passando caminhos de arquivo em vez de colar conteúdo:

1. wf-designer-testes
   Entradas: {{caminho_do_spec}}, {{dir_feature}}/descoberta.md e CLAUDE.md (política de testes, comandos e stack).
   Resultado esperado: {{dir_feature}}/plano-de-testes.md e esqueletos executáveis marcados como pendentes ("pendente: CA-xx"), com a suíte rodando verde.

2. wf-prototipista (somente se {{tem_frontend}} = sim)
   Entradas: {{caminho_do_spec}} (telas e estados), PRODUCT.md, DESIGN.md (se existir) e CLAUDE.md (stack de frontend).
   Destino: código em {{dir_prototipo}} e capturas em {{dir_feature}}/prototipo/.
   Resultado esperado: protótipo navegável com dados mockados, DESIGN.md criado ou atualizado e capturas desktop e mobile de cada tela.

Peça a cada um uma resposta de no máximo 15 linhas: arquivos criados, decisões tomadas e dúvidas abertas.

Quando os dois terminarem:
- Me mostre o caminho das capturas e o comando para abrir o protótipo, e espere a minha aprovação. Para ajustes, redespache o wf-prototipista com o meu feedback literal e os mesmos caminhos (ele não guarda memória entre chamadas).
- Se o plano de testes apontar algum CA ambíguo ou não testável, me pergunte agora. Corrigir isso antes dos tickets custa muito menos do que depois.
- Atualize {{dir_feature}}/ESTADO.md com os caminhos dos artefatos e a etapa 03 concluída.
- Não limpe nem compacte: a próxima etapa (to-tickets) usa esta sessão.
```

## Sem frontend

Despache só o `wf-designer-testes`. No `ESTADO.md`, marque o protótipo como "⤳ pulado: sem frontend".
