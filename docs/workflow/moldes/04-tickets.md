# Molde 04 — Tickets com fatiamento vertical (`to-tickets`)

| | |
|---|---|
| **Como invocar** | Na **mesma sessão** do Molde 03, digite `/to-tickets` e cole o prompt abaixo como argumento. |
| **Sessão** | Continua a Sessão A e **termina aqui**. Depois de publicar e auditar os tickets, rode `/rename {{slug_da_feature}}-planejamento` e `/clear`. |
| **Modelo · esforço** | `opus` · `medium` (sem mudanças). |
| **Por quê** | Fatiar bem exige entender as dependências reais entre as partes. O Opus já tem a spec no contexto, e manter o modelo preserva o cache. |
| **Subagents** | `wf-auditor-tickets` (sonnet · medium, somente leitura) depois da publicação. |
| **Quando compactar** | Não compacte. Ao final, use `/clear` (não custa nada; `/compact` seria uma requisição grande para resumir algo que já está todo em arquivos). |
| **Entradas** | A spec no contexto, `plano-de-testes.md` e as capturas do protótipo. |
| **Saídas** | Os tickets no tracker (local: `.scratch/{{slug_da_feature}}/issues/NN-slug.md`) e `ESTADO.md` atualizado. |

## Variáveis

| Variável | O que preencher |
|---|---|
| `{{caminho_do_spec}}` | Caminho ou número da spec (está no `ESTADO.md`) |
| `{{dir_feature}}` | Igual aos moldes anteriores |
| `{{slug_da_feature}}` | Igual aos moldes anteriores |

> ⚑ **DECISÃO PADRÃO (D7): granularidade-alvo do ticket.** Até ~300 linhas de diff, até ~8 arquivos de produção e de 1 a 3 CAs: o ticket precisa caber em uma sessão de implementador sem compactação. **Motivo:** tickets pequenos mantêm o contexto de cada subagent curto (mais barato e com menos erros) e aumentam o paralelismo. **Alternativas não escolhidas:** tickets por história de usuário completa (menos tickets e menos coordenação, mas contextos grandes e merges mais arriscados) ou micro-tickets por função (coordenação e custo de setup dominam). Ajuste os números à sua stack depois das primeiras features.

## Prompt

```text
Quebre a spec {{caminho_do_spec}} em tickets para implementação por subagents em paralelo.

FATIAMENTO
- Vertical (tracer bullets): cada ticket atravessa as camadas de que precisa (dados → API → UI → testes) e pode ser demonstrado sozinho. Não aceito ticket por camada ("todo o schema", "toda a API"). Motivo: fatias horizontais só funcionam quando tudo termina, o que impede verificação incremental e paralelismo útil.
- O primeiro ticket é o esqueleto ponta a ponta (walking skeleton) do fluxo mais crítico, para validar a arquitetura cedo.
- Granularidade-alvo: até ~300 linhas de diff, até ~8 arquivos de produção e de 1 a 3 CAs por ticket.
- Para refatorações que atravessam o código inteiro, use expandir → migrar em lotes → contrair.

CADA TICKET CONTÉM
- Objetivo em uma frase e os IDs dos CAs da spec que ele satisfaz.
- Os testes pendentes do {{dir_feature}}/plano-de-testes.md que ele deve ativar (caminho e nome).
- A tela correspondente do protótipo, se tiver UI.
- Os arquivos que provavelmente vai tocar. Motivo: é assim que se detectam colisões entre tickets paralelos.
- Bloqueios: os tickets que precisam terminar antes.
- complexidade: baixa | média | alta. Os de complexidade alta serão implementados em opus.
- O que está fora do escopo do ticket.

COLISÕES
Dois tickets que tocam o mesmo arquivo compartilhado (registro de rotas, migrations, container de injeção, tipos globais, arquivos de i18n, configuração de testes) recebem um bloqueio entre si ou têm os nomes exatos fixados no texto do ticket. Motivo: evita conflito de merge na branch de integração.

Antes de publicar, me apresente a lista numerada para aprovação.

DEPOIS DE PUBLICAR
1. Despache o wf-auditor-tickets com os caminhos dos tickets, da spec e do plano de testes. Corrija o que ele apontar e republique só os tickets afetados.
2. Atualize {{dir_feature}}/ESTADO.md: caminho dos tickets, a tabela de tickets (ID e complexidade), etapa 04 concluída e próximo passo "Molde 05".
3. Termine respondendo apenas: "Pronto. Rode /rename {{slug_da_feature}}-planejamento e /clear."
```
