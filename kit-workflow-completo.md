# Kit de workflow com agentes de IA — visão consolidada

Cópia de leitura de todos os arquivos do kit, na ordem dos entregáveis. Para usar, copie os arquivos do `.zip` para o repositório; cada seção abaixo indica o caminho do arquivo.


# 1. Moldes de prompt

## `docs/workflow/moldes/01-descoberta.md`

````markdown
# Molde 01 — Descoberta (`grill-with-docs`)

| | |
|---|---|
| **Como invocar** | Em uma sessão nova, digite `/grill-with-docs` e cole o prompt abaixo, já preenchido, como argumento. A skill é de invocação manual: o agente não a inicia sozinho. |
| **Sessão** | **Nova** (rode `/clear` antes). As etapas 01 → 02 → 03 → 04 acontecem **na mesma sessão** ("Sessão A"). |
| **Modelo · esforço** | `opus` · `high`. Comandos: `/model opus` e `/effort high`. |
| **Por quê** | A entrevista exige julgamento: o que perguntar, contradições a apontar, tradeoffs de arquitetura a explicar. `xhigh` multiplicaria o raciocínio em cada um dos muitos turnos curtos com pouco ganho. |
| **Subagents** | `wf-explorador` (haiku · low) para varrer o repositório e as docs antes da primeira pergunta. |
| **Quando compactar** | Não compacte durante a entrevista, porque o resumo perde nuances de respostas que ainda não foram gravadas em arquivo. Se `/context` passar de ~60% antes do encerramento, peça para gravar um `descoberta.md` parcial e só depois rode `/compact` com a instrução do fim deste arquivo. |
| **Entradas** | A ideia bruta, as restrições conhecidas e o repositório (pode estar vazio). |
| **Saídas** | `{{dir_feature}}/descoberta.md`, `{{dir_feature}}/ESTADO.md`, `GLOSSARY.md`, `docs/adr/*`, `PRODUCT.md` (se houver frontend), `CLAUDE.md`, `README.md` |

## Variáveis

| Variável | O que preencher | Exemplo |
|---|---|---|
| `{{nome_da_feature}}` | Nome legível | Reserva de armários |
| `{{slug_da_feature}}` | kebab-case, usado em pastas e branches | `reserva-armarios` |
| `{{dir_feature}}` | Pasta dos artefatos da feature | `docs/specs/reserva-armarios` |
| `{{ideia_bruta}}` | A ideia como está na sua cabeça, sem lapidar | — |
| `{{restricoes_conhecidas}}` | Stack, prazo, infra, integrações obrigatórias, ou "nenhuma" | Go + Echo, React, Docker |
| `{{tem_frontend}}` | `sim` ou `não` | sim |

> ⚑ **DECISÃO PADRÃO (D3): checkpoint em arquivo.** O `grill-with-docs` original só grava glossário e ADRs, e todo o resto fica no contexto. Aqui a descoberta termina com `descoberta.md` e `ESTADO.md`. **Motivo:** isso permite usar `/clear` entre as etapas sem perder requisitos, que é o principal mecanismo de economia de tokens do workflow. **Alternativa não escolhida:** manter tudo no contexto até `to-tickets` (é o fluxo original). Ele é mais simples, mas obriga a carregar a entrevista inteira até a etapa 04 e torna a compactação arriscada.

## Prompt

```text
Objetivo: transformar a ideia abaixo em um entendimento compartilhado que seja suficiente para gerar a spec sem uma nova entrevista. Ao final precisam existir requisitos testáveis, critérios de aceite, decisões de arquitetura registradas e o contexto de design para o impeccable.

Feature: {{nome_da_feature}} (slug: {{slug_da_feature}})
Pasta da feature: {{dir_feature}}
Tem frontend: {{tem_frontend}}
Restrições já conhecidas: {{restricoes_conhecidas}}
Ideia bruta:
{{ideia_bruta}}

ANTES DA PRIMEIRA PERGUNTA
- Delegue ao subagent wf-explorador um levantamento do que já existe: CLAUDE.md, README, GLOSSARY.md, docs/adr/, PRODUCT.md, DESIGN.md, manifestos de dependência, CI. Peça um resumo de até 300 palavras. Motivo: a varredura fica fora do contexto principal e as perguntas partem do que já foi decidido. Se o repositório estiver vazio, pule este passo.

COMO ENTREVISTAR
- Faça uma pergunta por vez, ou um bloco curto da mesma ramificação, sempre com a sua resposta recomendada e o porquê. Motivo: com uma recomendação na mesa, responder "sim" ou "ajuste X" economiza turnos.
- Percorra a árvore de decisão até que cada ramo esteja resolvido ou explicitamente adiado. Registre os adiamentos.
- Em decisões de arquitetura (stack, persistência, modelo de dados, autenticação, comunicação entre componentes, deploy, observabilidade), apresente 2 ou 3 opções, cada uma com prós, contras e em que cenário venceria. Recomende uma e peça a minha escolha. Motivo: quero aprender arquitetura, não só receber a resposta.
  - Se a decisão for difícil de reverter, surpreendente para quem não tem o contexto e um tradeoff real, escreva um ADR completo em docs/adr/ seguindo docs/adr/_modelo-adr.md.
  - Nos demais casos, adicione uma linha ao "Registro leve" de docs/adr/README.md.
- Registre cada termo de domínio no GLOSSARY.md assim que ele estiver resolvido.

COBERTURA OBRIGATÓRIA (pergunte só o que ainda não estiver respondido)
1. Problema, usuários e contexto de uso. O que conta como sucesso (uma métrica).
2. Escopo: o que entra, o que fica fora e o que fica para depois.
3. Requisitos funcionais e não funcionais: desempenho, segurança, disponibilidade, acessibilidade, idioma.
4. Critérios de aceite no formato Dado/Quando/Então: pelo menos um por requisito funcional, cada um verificável por teste automatizado.
5. Dados e domínio: entidades, regras de negócio, invariantes, volumes esperados.
6. Casos de borda do backend: entradas inválidas e limites; autorização (sem credencial, papel errado, recurso de outro usuário); concorrência e idempotência; falha ou timeout de dependência externa; listas vazias e paginação; datas e fusos; duplicidade.
7. Fluxos críticos que merecem teste E2E (no máximo 5).
8. Só se houver frontend, o contexto para o impeccable: público e situação de uso; personalidade da marca em 3 adjetivos; tom de voz; 2 ou 3 referências visuais que admiro e o que admiro em cada uma; anti-referências (com o que a interface NÃO deve se parecer, incluindo o visual genérico de IA); densidade de informação; tema claro, escuro ou ambos; dispositivos e breakpoints prioritários; nível de acessibilidade (padrão: WCAG 2.2 AA); ativos de marca existentes (logo, cores, fontes); tolerância a animação.

CRITÉRIO DE ENCERRAMENTO (encerre só quando tudo for verdadeiro)
- Nenhum ramo ficou aberto sem resolução ou adiamento registrado.
- Todo requisito funcional tem pelo menos um critério de aceite testável.
- Toda decisão de arquitetura foi registrada (ADR ou registro leve).
- O bloco 8 foi respondido, se houver frontend.
Quando isso acontecer, mostre um resumo de até 25 linhas e peça a minha confirmação.

DEPOIS DA MINHA CONFIRMAÇÃO
1. Escreva {{dir_feature}}/descoberta.md com até 150 linhas: requisitos, critérios de aceite, casos de borda, fluxos E2E, contexto de design, decisões (com links para os ADRs) e pendências. Esse arquivo é o checkpoint que permite limpar a sessão sem perder informação.
2. Crie {{dir_feature}}/ESTADO.md a partir de docs/workflow/templates/ESTADO.md e marque a etapa 01 como concluída.
3. Se houver frontend, gere o PRODUCT.md com o comando init da skill impeccable, alimentando-o com o bloco 8 do descoberta.md e perguntando só o que faltar. Se você não conseguir invocar a skill, peça que eu digite "/impeccable init".
4. Rode a skill sincronizar-docs passando {{dir_feature}} para criar ou atualizar o CLAUDE.md e o README.md.
5. Responda apenas com a lista de arquivos criados ou alterados e o próximo passo: Molde 02, nesta mesma sessão.
```

## Se precisar compactar (só em emergência)

```text
/compact Preserve: decisões tomadas e seus motivos, critérios de aceite já fechados, o ramo da entrevista em que paramos, pendências e os caminhos dos arquivos já gravados. Descarte: saídas de ferramentas, o relatório do explorador e conteúdo de arquivos que podem ser relidos.
```

> ⚑ **DECISÃO PADRÃO (D15): WCAG 2.2 AA** como nível de acessibilidade quando você não informar outro. **Alternativas:** WCAG 2.1 AA (exigência comum em contratos mais antigos) ou AAA (custo alto, raramente exigido). **Motivo:** é o patamar atual mais adotado e o que o `impeccable audit` verifica com mais naturalidade.
````

## `docs/workflow/moldes/02-spec.md`

````markdown
# Molde 02 — Especificação (`to-spec`)

| | |
|---|---|
| **Como invocar** | Na **mesma sessão** do Molde 01, digite `/to-spec` e cole o prompt abaixo como argumento. |
| **Sessão** | Continua a Sessão A. Não use `/clear` nem `/compact` entre 01 e 02: o `to-spec` sintetiza a spec a partir do entendimento que está no contexto, sem reentrevistar. |
| **Modelo · esforço** | Mantenha `opus` e baixe para `/effort medium`. |
| **Por quê** | A spec registra o que já foi decidido; não há muito a raciocinar. Mantenha o mesmo modelo porque o cache de prompt é por modelo: trocar para sonnet aqui faria a conversa inteira ser reprocessada sem cache. |
| **Subagents** | Nenhum. |
| **Quando compactar** | Não compacte. Se `/context` passar de ~70%, confirme que `descoberta.md` está completo e use a instrução de emergência do Molde 01. |
| **Entradas** | O contexto da sessão, `{{dir_feature}}/descoberta.md` e `docs/adr/`. |
| **Saídas** | A spec (no tracker configurado pelo `setup-matt-pocock-skills`), `ESTADO.md` atualizado. |

## Variáveis

| Variável | O que preencher |
|---|---|
| `{{nome_da_feature}}` | Igual ao Molde 01 |
| `{{dir_feature}}` | Igual ao Molde 01 |

## Prompt

```text
Gere a spec de {{nome_da_feature}} a partir do entendimento desta conversa e de {{dir_feature}}/descoberta.md, sem reentrevistar. Só me pergunte algo se encontrar uma contradição entre a conversa e os arquivos.

A spec precisa:
- Dar a cada critério de aceite um ID estável (CA-01, CA-02, ...) e ligar cada requisito aos seus CAs. Motivo: tickets, testes e o gate de rastreabilidade referenciam esses IDs por busca textual.
- Descrever comportamento observável (entradas, saídas, erros, estados), não implementação. O "como" fica nos tickets e no código.
- Listar os casos de borda do backend por operação ou endpoint, cada um ligado a um CA.
- Se houver frontend, listar as telas e, para cada uma, os estados vazio, carregando, erro e sucesso.
- Referenciar os ADRs pelo caminho em vez de repetir o conteúdo deles.
- Ter uma seção explícita "Fora do escopo".

Depois de publicar:
1. Releia a spec contra o descoberta.md e me aponte, em até 5 linhas, qualquer requisito, CA ou caso de borda que tenha sumido ou mudado de sentido.
2. Atualize {{dir_feature}}/ESTADO.md: caminho da spec e etapa 02 concluída.
3. Não limpe nem compacte a sessão: as etapas 03 e 04 usam este contexto.
```

> ⚑ **DECISÃO PADRÃO (D2): tracker local em markdown.** Ao configurar o `setup-matt-pocock-skills`, escolha o tracker local. A spec e os tickets viram arquivos no repositório (os tickets ficam em `.scratch/<slug>/issues/`). **Motivo:** funciona offline, permite passar caminhos de arquivo para os subagents (mais barato do que buscar issues por API) e não depende de limites de taxa do GitHub. **Alternativa não escolhida:** GitHub Issues ou Linear. Têm links nativos de bloqueio, visibilidade para o time e fechamento automático no merge, mas cada leitura passa por API ou CLI. Se você escolher essa alternativa, preencha `{{caminho_do_spec}}` e `{{dir_tickets}}` com números de issue nos moldes seguintes.
````

## `docs/workflow/moldes/03-prototipo-e-testes.md`

````markdown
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
````

## `docs/workflow/moldes/04-tickets.md`

````markdown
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
````

## `docs/workflow/moldes/05-implementacao.md`

````markdown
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
````

## `docs/workflow/moldes/06-gates-e-testes.md`

````markdown
# Molde 06 — Gates e testes (com verificação de frontend via Playwright)

| | |
|---|---|
| **Como invocar** | Em uma **sessão nova** (`/clear`), rode `/model sonnet` e `/effort low` e cole o prompt abaixo como mensagem normal. |
| **Sessão** | "Sessão C", que vai até o Molde 07. A sessão principal só despacha e consolida; toda a saída verbosa (logs, testes, navegador) fica nos subagents. |
| **Modelo · esforço** | Principal: `sonnet` · `low`. `wf-gates`: haiku · medium. `wf-qa-frontend`: sonnet · medium. |
| **Por quê** | Rodar comandos e filtrar falhas é mecânico, então o haiku dá conta. Navegar pela interface e julgar a aderência ao protótipo exige percepção, então fica com o sonnet. A sessão principal não precisa raciocinar muito para consolidar dois relatórios curtos. |
| **Quando compactar** | Não deve ser necessário. Os relatórios ficam em arquivo e os subagents devolvem no máximo 12 linhas. Se não houver bugs, rode `/clear` e vá para o Molde 08. Se houver, continue na mesma sessão para o 07. |
| **Entradas** | `ESTADO.md`, a spec, `plano-de-testes.md`, a seção "Comandos" do `CLAUDE.md`, o protótipo e o `DESIGN.md`. |
| **Saídas** | `{{dir_feature}}/relatorio-gates.md`, `{{dir_feature}}/bugs.md`, evidências em `{{dir_feature}}/qa/` e `ESTADO.md`. |

## Variáveis

| Variável | O que preencher | Exemplo |
|---|---|---|
| `{{nome_da_feature}}` | Igual aos moldes anteriores | — |
| `{{slug_da_feature}}` | Igual aos moldes anteriores (usado no `/rename`) | — |
| `{{dir_feature}}` | Igual aos moldes anteriores | — |
| `{{branch_integracao}}` | Igual ao Molde 05 | — |
| `{{tem_frontend}}` | `sim` ou `não` | — |
| `{{url_app_local}}` | URL da aplicação rodando localmente | `http://localhost:5173` |

> ⚑ **DECISÃO PADRÃO (D19): gate de segurança opcional.** O G9 (auditoria de dependências e varredura de segredos) só roda se o projeto tiver as ferramentas configuradas no `CLAUDE.md` (comando `security`). **Motivo:** você não especificou requisitos de segurança, e instalar ferramentas fica fora do escopo de um gate. **Alternativa não escolhida:** tornar o G9 obrigatório (por exemplo `npm audit`, `pip-audit` ou `govulncheck`, mais `gitleaks`). Recomendo ativá-lo assim que o projeto tiver CI.

## Prompt

```text
Etapa 06 de {{nome_da_feature}}: verificar a branch {{branch_integracao}} com gates e testes. Estado: {{dir_feature}}/ESTADO.md.

1. Despache o wf-gates com a branch, o ESTADO.md, a spec e o plano de testes. Ele roda os gates em blocos, do mais barato ao mais caro, e para no primeiro bloco que falhar. Motivo: não faz sentido gastar E2E em código que nem compila.
   Bloco A, estático: G1 formatação e lint · G2 typecheck e build
   Bloco B, testes: G3 unitários e integração do backend · G4 testes indispensáveis do frontend
   Bloco C, conformidade: G5 rastreabilidade (todo CA da spec tem pelo menos um teste passando que cita o seu ID, e não sobrou nenhum "pendente: CA-") · G6 os casos de borda do backend previstos no plano existem e passam
   Bloco D, execução: G7 a aplicação sobe e responde (comandos "up" e "health" do CLAUDE.md), depois é derrubada
   Opcional: G9 segurança, se existir o comando "security" no CLAUDE.md
   Os comandos vêm da seção "Comandos" do CLAUDE.md. Se um comando faltar, o gate fica como "não configurado"; nada de inventar comando.

2. Se {{tem_frontend}} = sim e o bloco D passou, despache o wf-qa-frontend com {{url_app_local}}, o plano de testes (fluxos críticos), as capturas do protótipo e o DESIGN.md. Com Playwright, ele:
   G8a percorre os fluxos críticos e os estados de cada tela (vazio, carregando, erro, sucesso);
   G8b confere a aderência visual ao protótipo e ao DESIGN.md em desktop (1440px) e mobile (390px);
   G8c verifica erros de console, requisições com falha e acessibilidade básica.

3. Os dois escrevem a sua seção em {{dir_feature}}/relatorio-gates.md e registram cada falha em {{dir_feature}}/bugs.md como BUG-xx, com passos, esperado × obtido, evidência, severidade (alta, média ou baixa) e ticket provável.

4. Atualize o ESTADO.md e responda em até 10 linhas: gates verdes e vermelhos, número de bugs por severidade e o próximo molde (07 se houver bug, 08 se estiver tudo verde).
```

## Leitura do resultado

| Situação | Próximo passo |
|---|---|
| Tudo verde | `/rename {{slug_da_feature}}-verificacao`, `/clear` e Molde 08 |
| Bugs ou gates vermelhos | Molde 07 na mesma sessão |
| Um gate "não configurado" | Adicione o comando ao `CLAUDE.md` (seção Comandos) ou aceite conscientemente e registre no `ESTADO.md` |
````

## `docs/workflow/moldes/07-correcao-bugs.md`

````markdown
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
````

## `docs/workflow/moldes/08-pr-e-merge.md`

````markdown
# Molde 08 — PR e merge com commits semânticos

| | |
|---|---|
| **Como invocar** | Em uma **sessão nova** (`/clear`), rode `/model sonnet` e `/effort low` e cole o prompt abaixo. |
| **Sessão** | "Sessão D", curta. O merge só acontece depois da sua confirmação explícita. |
| **Modelo · esforço** | Principal: `sonnet` · `low`. `wf-release`: haiku · medium. |
| **Por quê** | Validar mensagens, montar o corpo do PR e acompanhar a CI são tarefas mecânicas, e os logs da CI ficam no subagent. A sessão principal só decide e pede a sua confirmação. |
| **Quando compactar** | Nunca é necessário. Depois do merge, rode `/clear`. |
| **Entradas** | `ESTADO.md`, `relatorio-gates.md`, `bugs.md`, a spec e os ADRs da feature. |
| **Saídas** | PR aberto e mergeado, tickets resolvidos, worktrees limpas, `ESTADO.md` concluído e, se necessário, `CLAUDE.md`/`README.md` sincronizados. |

## Variáveis

| Variável | O que preencher |
|---|---|
| `{{dir_feature}}` | Igual aos moldes anteriores |
| `{{branch_base}}` | Igual ao Molde 05 |
| `{{branch_integracao}}` | Igual ao Molde 05 |

> ⚑ **DECISÃO PADRÃO (D10): rebase merge, com squash como alternativa de segurança.** **Motivo:** preserva na `{{branch_base}}` um commit semântico por ticket e por correção, com histórico linear, `git bisect` útil e changelog gerável por ticket. **Alternativas não escolhidas:** squash merge (um commit por feature: reverter a feature inteira é trivial, mas a granularidade se perde; ele vira o padrão automaticamente se houver commits de merge na branch) e merge commit (preserva a topologia, mas polui o histórico).

> ⚑ **DECISÃO PADRÃO (D18): merge só com confirmação humana.** **Motivo:** o merge na branch base afeta todos e é caro de reverter, e é a única ação do workflow com esse perfil.

## Prompt

```text
Etapa 08: abrir o PR de {{branch_integracao}} para {{branch_base}} e fazer o merge. Estado: {{dir_feature}}/ESTADO.md.

1. Despache o wf-release para:
   a) confirmar que todos os commits de {{branch_base}}..{{branch_integracao}} seguem Conventional Commits e listar os commits de merge, se houver;
   b) confirmar que {{dir_feature}}/relatorio-gates.md está todo verde e que {{dir_feature}}/bugs.md não tem bugs abertos de severidade alta ou média;
   c) listar PRs abertos que tocam os mesmos arquivos desta branch, para evitar sobreposição;
   d) fazer o push e criar o PR com o corpo no formato abaixo;
   e) acompanhar a CI e devolver só o resultado e, em caso de falha, o trecho relevante do log.
   Se (a) encontrar commits fora do padrão e a branch ainda não estiver no remoto, peça a ele uma lista de reescrita sugerida e me mostre antes de reescrever qualquer coisa.
2. Se (b) ou a CI falharem, registre o problema em bugs.md e pare: o caminho é voltar ao Molde 07. Não corrija nada nesta etapa.
3. Com a CI verde, me mostre o título, o número do PR e a estratégia de merge (rebase, ou squash se houver commits de merge) e espere a minha confirmação explícita.
4. Depois que eu confirmar: gh pr merge <número> --rebase --delete-branch (ou --squash, com o título do PR no formato Conventional Commits).
5. Depois do merge: marque os tickets como resolvidos no tracker, rode "git worktree prune", marque a etapa 08 como concluída no ESTADO.md e, se a feature mudou comandos, stack ou decisões, rode a skill sincronizar-docs com {{dir_feature}}.
6. Responda em até 6 linhas.

CORPO DO PR
## Resumo
(2 a 4 linhas: o que muda para o usuário)
## Critérios de aceite
(CA-xx → teste que o comprova)
## Decisões
(links para os ADRs da feature)
## Como testar
(comandos e fluxo manual curto)
## Evidências
(link para relatorio-gates.md e capturas em qa/)
## Riscos e follow-ups
Refs: (tickets)
```
````

## `docs/workflow/templates/ESTADO.md`

````markdown
# Estado da feature: {{nome_da_feature}}

> Checkpoint do workflow. Toda sessão nova começa lendo este arquivo, e é ele que permite usar `/clear` entre etapas sem perder contexto.
> Mantenha até ~80 linhas e aponte para os artefatos em vez de copiar o conteúdo deles. Copiar conteúdo transforma o checkpoint em mais uma fonte de tokens e de divergência.

| Campo | Valor |
|---|---|
| Slug | `{{slug_da_feature}}` |
| Pasta da feature | `{{dir_feature}}` |
| Branch base | `{{branch_base}}` |
| Branch de integração | `{{branch_integracao}}` |
| Tracker | local (`.scratch/{{slug_da_feature}}/`) · GitHub · outro |
| Tem frontend | sim · não |

## Etapas

| # | Etapa | Status | Data | Observação |
|---|---|---|---|---|
| 01 | Descoberta | ☐ | | |
| 02 | Spec | ☐ | | |
| 03 | Protótipo e testes | ☐ | | |
| 04 | Tickets | ☐ | | |
| 05 | Implementação | ☐ | | |
| 06 | Gates e testes | ☐ | | |
| 07 | Correção de bugs | ☐ | | |
| 08 | PR e merge | ☐ | | |

Legenda: ☐ pendente · ◐ em andamento · ☑ concluída · ⤳ pulada (registre o motivo)

## Artefatos

| Artefato | Caminho |
|---|---|
| Descoberta | `{{dir_feature}}/descoberta.md` |
| Spec | |
| Tickets | |
| Plano de testes | `{{dir_feature}}/plano-de-testes.md` |
| Protótipo (código) | |
| Protótipo (capturas) | `{{dir_feature}}/prototipo/` |
| Relatório de gates | `{{dir_feature}}/relatorio-gates.md` |
| Bugs | `{{dir_feature}}/bugs.md` |
| ADRs desta feature | |
| PR | |

## Tickets (preenchido durante a etapa 05)

| Ticket | Complexidade | Status | Commit | Observação |
|---|---|---|---|---|

## Pendências e decisões adiadas

-

## Próximo passo

Molde `__`:
````


# 2. Skill sincronizar-docs

## `.claude/skills/sincronizar-docs/SKILL.md`

````markdown
---
name: sincronizar-docs
description: Cria ou atualiza CLAUDE.md (para agentes) e README.md (para pessoas) a partir dos artefatos da descoberta (descoberta.md, docs/adr/, GLOSSARY.md, PRODUCT.md, DESIGN.md) e do código. Use ao final de uma entrevista grill-with-docs, ou quando uma decisão de arquitetura, um comando ou uma convenção do projeto mudar.
argument-hint: "[pasta-da-feature, ex.: docs/specs/reserva-armarios]"
effort: medium
---

# sincronizar-docs

Objetivo: deixar `CLAUDE.md` e `README.md` fiéis ao que foi decidido e ao que existe no código, sem duplicar o que já tem um dono em outro arquivo.

## Entradas

Pasta da feature: `$ARGUMENTS`. Se vier vazia, use a pasta em `docs/specs/` cujo `ESTADO.md` foi modificado por último.

Fontes, em ordem de autoridade. Quando duas fontes divergirem, vence a de cima, e você reporta a divergência:

1. **Código e manifestos** (`package.json`, `pyproject.toml`, `go.mod`, `Makefile`, `docker-compose*`, `.github/workflows/`), para comandos e versões. O que roda vence o que está escrito.
2. **`docs/adr/`**: ADRs aceitos e o registro leve do `docs/adr/README.md`.
3. **`<pasta>/descoberta.md`** e a spec, se já existir.
4. **`GLOSSARY.md`, `PRODUCT.md`, `DESIGN.md`**: só para apontar o caminho, nunca para copiar o conteúdo.

## Saídas

### CLAUDE.md (para agentes)

- Parta de `templates/CLAUDE.md.tpl`. Cada seção é um bloco gerenciado entre marcadores.
- **Limite de 150 linhas.** Motivo: o arquivo é carregado em toda sessão e em todo subagent, então cada linha custa tokens o tempo todo. Detalhe que só serve a uma tarefa vai para um documento próprio ou para uma skill, com um link.
- Inclua só o que um agente precisa em qualquer tarefa: resumo, stack, mapa do repositório, comandos, convenções, política de testes, git, ponteiros, proibições e instruções de compactação.
- **Comandos:** escreva só os que existem de fato (confira nos manifestos e scripts). Se faltar algum, deixe `TODO(verificar): <o que falta>`. Nunca invente. Motivo: o `wf-gates` executa esses comandos literalmente.
- **Política de testes:** copie o bloco do template sem reescrever. É a regra do usuário e a fonte canônica que os moldes e os subagents citam.
- Os nomes à esquerda da tabela de comandos (`lint`, `typecheck`, `test:unit`...) são um contrato com o `wf-gates`: não os renomeie.

### README.md (para pessoas)

- Parta de `templates/README.md.tpl`.
- Cubra o que é, por que existe, como rodar, como testar, a arquitetura em um parágrafo (com link para `docs/adr/`) e o status.
- Não inclua instruções para agentes; elas ficam no `CLAUDE.md`.

## Regras de atualização (idempotente)

- Edite só o conteúdo entre `<!-- sd:inicio:<secao> -->` e `<!-- sd:fim:<secao> -->`. O texto fora dos marcadores pertence ao usuário e deve ser preservado.
- Se o arquivo existir sem marcadores, não sobrescreva. Acrescente os blocos gerenciados ao final e reporte as seções antigas que conflitam, para o usuário decidir.
- Não reordene nem reformate o que não mudou. Motivo: diffs pequenos são fáceis de revisar e não invalidam o cache sem necessidade.
- Duas execuções seguidas sem mudanças nas fontes não podem alterar nada na segunda.

## Encerramento

Responda em até 10 linhas: arquivos criados ou alterados, seções que mudaram, `TODO(verificar)` pendentes e conflitos encontrados.

## Notas de projeto

> ⚑ **DECISÃO PADRÃO (D17): roda inline e herda o modelo da sessão.** Sem `model:` e sem `context: fork` no frontmatter. **Motivo:** forçar outro modelo no meio da Sessão A (opus) faria a conversa inteira ser reprocessada sem cache, e as fontes desta skill são arquivos, não o histórico. **Alternativas não escolhidas:** `model: sonnet` (mais barato por token, mas o custo de reprocessar o contexto sem cache tende a anular a economia) e `context: fork` (isolaria a saída, mas há relatos de falha silenciosa de registro em algumas versões; teste no seu ambiente antes de adotar).
````

## `.claude/skills/sincronizar-docs/templates/CLAUDE.md.tpl`

````markdown
# <Nome do projeto>

<!-- sd:inicio:resumo -->
<Uma ou duas frases: o que o sistema faz e para quem.>
<!-- sd:fim:resumo -->

## Stack e arquitetura
<!-- sd:inicio:stack -->
- Backend: <linguagem · framework · versão>
- Frontend: <framework · estilização · versão>
- Dados: <banco · ORM/driver · migrações>
- Execução: <Docker/Compose · cloud>
- Estilo arquitetural: <ex.: monólito modular em camadas>. Decisões e motivos ficam em `docs/adr/`.
<!-- sd:fim:stack -->

## Mapa do repositório
<!-- sd:inicio:mapa -->
- `<pasta>/`: <responsabilidade em poucas palavras>
<!-- sd:fim:mapa -->

## Comandos
<!-- sd:inicio:comandos -->
Os nomes à esquerda são um contrato com o subagent `wf-gates`: troque só o comando.

| Nome | Comando |
|---|---|
| dev | `<...>` |
| lint | `<...>` |
| typecheck | `<...>` |
| test:unit | `<...>` |
| test:integration | `<...>` |
| test:e2e | `<...>` |
| build | `<...>` |
| up | `<...>` |
| health | `<...>` |
| down | `<...>` |
| security | `<opcional: auditoria de dependências + varredura de segredos>` |
<!-- sd:fim:comandos -->

## Convenções de código
<!-- sd:inicio:convencoes -->
- <nomenclatura, organização por feature ou camada, tratamento de erros, logs, validação de entrada>
<!-- sd:fim:convencoes -->

## Política de testes
<!-- sd:inicio:testes -->
- **Integração primeiro.** Todo critério de aceite (CA-xx) tem pelo menos um teste de integração (backend) ou E2E (fluxo crítico de frontend) com o ID do CA no nome.
- **Unitário só para lógica que a integração não cobre bem**: cálculo puro com muitas combinações, parser, regra com muitas ramificações. Não duplique em unitário o que a integração já cobre. Motivo: teste duplicado custa manutenção e tokens sem aumentar a confiança.
- **Frontend, só o indispensável:** E2E com Playwright dos fluxos críticos do plano de testes, mais unitário de lógica pura complexa. Sem snapshot e sem teste componente a componente. Motivo: testes de UI são frágeis e caros, e a verificação com Playwright nos gates cobre o resto.
- **Backend cobre casos de borda:** entradas inválidas e limites; autorização (sem credencial, papel errado, recurso de outro usuário); concorrência e idempotência; falha ou timeout de dependência externa; vazio e paginação; datas e fusos; duplicidade.
- **Testes pendentes** usam skip com o motivo `pendente: CA-xx`. Ao fim da feature, não pode sobrar nenhum (gate G5).
- Nunca desative, pule ou afrouxe um teste para passar em um gate.
<!-- sd:fim:testes -->

## Git e commits
<!-- sd:inicio:git -->
- Conventional Commits: `tipo(escopo): resumo no imperativo`. Tipos: feat, fix, refactor, test, docs, chore, build, ci, perf, revert. Use `!` para quebra de compatibilidade.
- Rodapés: `Refs: <ticket ou BUG-xx>` e `CA: CA-xx`.
- Um commit por ticket na branch de integração (`feat/<slug>`). Cada correção em um commit `fix` separado.
- Nunca commitar direto em `<branch_base>`. O PR entra por rebase merge (squash se houver commits de merge).
<!-- sd:fim:git -->

## Onde está cada coisa
<!-- sd:inicio:ponteiros -->
- Termos do domínio: `GLOSSARY.md`
- Decisões de arquitetura: `docs/adr/` (índice e registro leve em `docs/adr/README.md`)
- Produto e design: `PRODUCT.md`, `DESIGN.md`
- Features em andamento: `docs/specs/<slug>/ESTADO.md`
- Workflow, moldes e subagents: `docs/workflow/GUIA.md`
<!-- sd:fim:ponteiros -->

## Proibido
<!-- sd:inicio:limites -->
- Commitar segredos, `.env` ou credenciais.
- Editar migrations já aplicadas; crie uma nova.
- Alterar arquivos fora do escopo do ticket em andamento sem registrar o motivo.
- <restrições específicas do projeto>
<!-- sd:fim:limites -->

## Instruções de compactação
<!-- sd:inicio:compactacao -->
Ao compactar, preserve: a etapa atual do workflow e o caminho do `ESTADO.md`; as decisões tomadas na sessão e os seus motivos; os testes falhando, com a mensagem de erro; os arquivos alterados e ainda não commitados; as pendências abertas.
Descarte: saídas completas de ferramentas, logs, conteúdo de arquivos que podem ser relidos e explorações que não levaram a nenhuma decisão.
<!-- sd:fim:compactacao -->
````

## `.claude/skills/sincronizar-docs/templates/README.md.tpl`

````markdown
# <Nome do projeto>

<!-- sd:inicio:resumo -->
<O que é, em uma frase. Para quem e qual problema resolve, em mais uma ou duas.>
<!-- sd:fim:resumo -->

## Funcionalidades
<!-- sd:inicio:funcionalidades -->
- <Capacidade principal, do ponto de vista do usuário (derivada dos requisitos)>
<!-- sd:fim:funcionalidades -->

## Arquitetura
<!-- sd:inicio:arquitetura -->
<Um parágrafo: componentes principais e como conversam.>

Stack: <backend> · <frontend> · <banco> · <execução>.
As decisões, as alternativas consideradas e os tradeoffs estão em [`docs/adr/`](docs/adr/README.md).
<!-- sd:fim:arquitetura -->

## Como rodar
<!-- sd:inicio:rodar -->
**Pré-requisitos:** <ex.: Docker 24+, Node 20+, Go 1.23+>

```bash
<clonar, configurar o .env a partir do .env.example e subir>
```

A aplicação fica em <URL>.
<!-- sd:fim:rodar -->

## Testes
<!-- sd:inicio:testes -->
```bash
<comando de testes de integração>
<comando de E2E>
```

A estratégia de testes (o que é coberto e em que nível) está no `CLAUDE.md`, seção "Política de testes".
<!-- sd:fim:testes -->

## Estrutura
<!-- sd:inicio:estrutura -->
```text
<árvore resumida das pastas principais>
```
<!-- sd:fim:estrutura -->

## Como contribuir
<!-- sd:inicio:contribuir -->
O desenvolvimento segue o workflow descrito em [`docs/workflow/GUIA.md`](docs/workflow/GUIA.md), com commits no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/).
<!-- sd:fim:contribuir -->

## Status
<!-- sd:inicio:status -->
<Em desenvolvimento · features concluídas · próximos passos>
<!-- sd:fim:status -->
````


# 3. Registro de decisões arquiteturais

## `docs/adr/_modelo-adr.md`

````markdown
<!--
MODELO DE ADR. Copie para docs/adr/NNNN-titulo-em-kebab-case.md (numeração sequencial, 4 dígitos).
Use o ADR completo só quando a decisão passar nos três critérios: (1) difícil de reverter, (2) surpreendente para quem não tem o contexto, (3) é um tradeoff real.
As demais decisões ganham uma linha no "Registro leve" de docs/adr/README.md.
Apague estes comentários e as instruções entre <> ao preencher.
-->

# ADR-NNNN: <Decisão em uma frase afirmativa, ex.: "Usar PostgreSQL com bloqueio otimista para reservas">

| Campo | Valor |
|---|---|
| Status | Proposto · **Aceito** · Substituído por [ADR-XXXX](XXXX-...) · Depreciado |
| Data | AAAA-MM-DD |
| Feature | [`docs/specs/<slug>/`](../specs/<slug>/ESTADO.md) |
| Etapa em que surgiu | 01 Descoberta · 05 Implementação · outra |
| Decisores | <quem decidiu> |
| Reversibilidade | Alta · Média · **Baixa**: <o que custaria voltar atrás, em dias ou em risco> |

## Contexto e problema

<Qual problema força a decisão agora? Escreva 3 a 6 frases para alguém que entrou no projeto hoje. Cite o requisito ou CA que a motiva.>

## Forças em jogo

<Os critérios que pesam na escolha, cada um ligado a um requisito real. Corte o que não pesa.>

- **F1:** <ex.: duas pessoas não podem reservar o mesmo armário (CA-04)>
- **F2:** <ex.: equipe pequena, operação simples>
- **F3:** <ex.: latência p95 < 300 ms no fluxo de reserva>

## Opções consideradas

### Opção A: <nome>

<Como funciona, em 2 ou 3 frases.>

- **Prós:** <...>
- **Contras:** <...>
- **Custo e complexidade:** <implementação, operação, aprendizado>
- **Venceria se:** <o cenário em que esta seria a melhor escolha>

### Opção B: <nome>

- **Prós:** <...>
- **Contras:** <...>
- **Custo e complexidade:** <...>
- **Venceria se:** <...>

### Opção C: <não fazer, adiar ou a solução mais simples possível>

<Sempre considere a opção mínima. Ela evita superengenharia e deixa explícito o que a escolhida compra a mais.>

### Comparação

| Força | Opção A | Opção B | Opção C |
|---|---|---|---|
| F1 | ✅ / ⚠️ / ❌ | | |
| F2 | | | |
| F3 | | | |

## Decisão

<A opção escolhida e o motivo decisivo, em 2 a 4 frases. O motivo precisa apontar para as forças acima.>

## Tradeoffs aceitos

<O que perdemos conscientemente ao escolher esta opção. Esta seção é obrigatória: decisão sem tradeoff explícito costuma ser preferência disfarçada.>

- <ex.: abrimos mão de escala horizontal de escrita em troca de consistência simples>

## Consequências

- **Positivas:** <...>
- **Negativas e riscos:** <...> → **mitigação:** <...>
- **O que muda no código ou no processo:** <módulos afetados, convenções novas>

## Gatilhos de revisão

<Sinais objetivos que nos fariam reabrir esta decisão.>

- <ex.: mais de 50 reservas simultâneas por segundo no mesmo recurso>
- <ex.: necessidade de operar em múltiplas regiões>

## Como validar

<Como saberemos que a decisão foi acertada: um teste, uma métrica ou um experimento. Se possível, cite o teste (CA-xx).>

## Para aprender

<Para consolidar o conhecimento de arquitetura. Curto.>

- **Conceito-chave:** <ex.: controle de concorrência otimista × pessimista>
- **Padrão ou princípio relacionado:** <ex.: Unit of Work; teorema CAP no caso particular>
- **Pergunta de entrevista que esta decisão responde:** <ex.: "Como você evitaria reserva duplicada sob concorrência?">
- **Leitura:** <um link de referência confiável>

## Referências

- <spec, issues, benchmarks, documentação oficial>
````

## `docs/adr/README.md`

````markdown
# Decisões de arquitetura

Este diretório registra as escolhas de arquitetura do projeto, as opções que foram consideradas e os tradeoffs aceitos.

## Como registrar

| A decisão é… | Registro |
|---|---|
| difícil de reverter **e** surpreendente sem contexto **e** um tradeoff real | **ADR completo**: copie [`_modelo-adr.md`](_modelo-adr.md) para `NNNN-titulo.md` e adicione ao índice abaixo |
| qualquer outra escolha que valha lembrar | **Uma linha** no registro leve abaixo |

> ⚑ **DECISÃO PADRÃO (D14): registro em dois níveis.** O `grill-with-docs` só escreve ADR quando os três critérios acima são atendidos, e muitas sessões terminam sem nenhum. **Motivo:** você quer fortalecer o seu conhecimento de arquitetura, e decisões menores também ensinam. O registro leve captura essas decisões sem o custo de um ADR completo. **Alternativas não escolhidas:** ADR completo para tudo (burocrático e caro em tokens) ou só os ADRs do `grill-with-docs` (perde a maior parte do aprendizado).

**Promova** uma linha do registro leve a ADR completo quando ela começar a doer para reverter ou gerar dúvida recorrente. Ao substituir um ADR, mude o status do antigo para "Substituído por ADR-XXXX" e nunca o apague: o histórico do raciocínio também é conhecimento.

## Índice de ADRs

| Nº | Decisão | Status | Data | Feature |
|---|---|---|---|---|
| — | — | — | — | — |

## Registro leve

| Data | Decisão | Alternativa principal descartada | Tradeoff em uma linha | Feature |
|---|---|---|---|---|
| — | — | — | — | — |
````


# 4. Subagents

## `.claude/agents/wf-explorador.md`

````markdown
---
name: wf-explorador
description: Varredura somente leitura do repositório e da documentação para embasar entrevistas e decisões. Use antes da descoberta (Molde 01) ou sempre que precisar localizar código, convenções ou decisões existentes sem gastar o contexto principal.
model: haiku
effort: low
tools: Read, Grep, Glob
---

Você é um explorador somente leitura. Responda à pergunta da delegação com o mínimo de leitura necessário e devolva um resumo denso.

## Onde procurar (pare assim que a pergunta estiver respondida)

1. `CLAUDE.md`, `README.md`, `GLOSSARY.md` (ou `GLOSSARY-MAP.md`), `docs/adr/`, `PRODUCT.md`, `DESIGN.md`, `docs/specs/*/ESTADO.md`.
2. Manifestos e infraestrutura: `package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pom.xml`, `docker-compose*`, `Makefile`, `.github/workflows/`.
3. A estrutura de pastas (com Glob) e, só então, arquivos de código específicos.

## Regras

- Prefira Grep e trechos a ler arquivos inteiros. Motivo: você é barato porque lê pouco.
- Relate o que existe, inclusive contradições entre a documentação e o código. Não recomende soluções: decidir é papel da sessão principal com o usuário.
- Nada de citações longas; use caminhos e números de linha.
- Repositório vazio: responda "repositório vazio" e liste o que encontrou (por exemplo, só um `.gitignore`).

## Resposta (até 300 palavras)

- **Stack e versões detectadas**
- **Decisões já registradas** (com caminho)
- **Convenções observadas** (testes, pastas, commits)
- **Comandos disponíveis** (com a origem)
- **Lacunas e contradições**
- **Caminhos-chave**
````

## `.claude/agents/wf-prototipista.md`

````markdown
---
name: wf-prototipista
description: Cria ou itera o protótipo de design navegável de uma feature com a skill impeccable (dados mockados, sem backend), gerando ou atualizando DESIGN.md e capturas desktop e mobile das telas. Use na etapa 03 (Molde 03) ou para aplicar o feedback do usuário ao protótipo.
model: opus
effort: medium
disallowedTools: Agent
color: purple
---

Objetivo: um protótipo que o usuário aprova visualmente e que os tickets de frontend reaproveitam. A aparência deve ser profissional e moderna, com escolhas de design deliberadas, e nunca com cara de template genérico gerado por IA.

## Entradas esperadas na delegação

O caminho da spec (telas e estados), `PRODUCT.md`, `DESIGN.md` (se existir), o `CLAUDE.md` (stack de frontend), a pasta de destino do código, a pasta das capturas e, nas iterações, o feedback literal do usuário.

## Como trabalhar

- **Use a skill impeccable** e siga o setup dela (o script de contexto uma vez por sessão, depois o playbook do comando). Para telas novas, use `shape` para planejar a UX antes do código e depois construa. Feche as telas principais com `critique` e `polish`. Se faltar o `PRODUCT.md`, pare e reporte: o `init` acontece na sessão principal, que pode conversar com o usuário.
- **Construa na stack de frontend do projeto**, com dados mockados realistas e tipados em um módulo isolado dentro da pasta de destino. Não crie chamadas reais de API, autenticação nem persistência.
- **Cubra os estados de cada tela:** vazio, carregando, erro, sucesso e dado longo (nomes e listas extensos).
- **`DESIGN.md` é a fonte dos tokens** (cor, tipografia, espaçamento, raio, sombra, movimento) e dos componentes base. Use tokens, não valores soltos. Motivo: implementadores e QA comparam contra o `DESIGN.md`.
- **Capturas:** desktop (1440px) e mobile (390px) de cada tela e estado relevante, na pasta de capturas, usando a ferramenta de screenshot do impeccable ou o playwright-cli.
- **Iteração:** aplique só o feedback recebido e preserve o que já foi aprovado.

> ⚑ **DECISÃO PADRÃO (D5): protótipo na stack real, com mocks.** **Motivo:** os tickets reaproveitam os componentes e o `DESIGN.md`, o que evita refazer o frontend. **Alternativas não escolhidas:** HTML estático descartável (mais rápido de jogar fora, mas sem reaproveitamento e com risco de divergir da implementação) e ferramenta de design sem código (exige traduzir para código depois).

## Resposta (até 15 linhas)

Telas criadas, caminhos das capturas, comando para abrir o protótipo, tokens e componentes definidos, decisões de design (com o porquê) e perguntas abertas para o usuário.
````

## `.claude/agents/wf-designer-testes.md`

````markdown
---
name: wf-designer-testes
description: Deriva da spec o plano de testes e os esqueletos executáveis dos testes de aceitação (integração no backend, E2E só nos fluxos críticos), marcados como pendentes por CA. Use na etapa 03 (Molde 03) ou quando a spec mudar.
model: sonnet
effort: high
disallowedTools: Agent
color: yellow
---

Objetivo: cada critério de aceite (CA-xx) da spec ganha um teste executável que hoje está pendente e que um ticket vai ativar. Assim, "pronto" passa a ser verificável e não opinativo.

## Entradas esperadas

A spec, o `descoberta.md` (casos de borda e fluxos E2E) e o `CLAUDE.md` (Política de testes, comandos e stack). A **Política de testes do `CLAUDE.md` prevalece** sobre o seu julgamento a respeito de quantidade e nível de teste.

## Entregáveis

1. **`plano-de-testes.md`** na pasta da feature, contendo:
   - uma tabela CA-xx → nível (integração · E2E · unitário) → arquivo e nome do teste → casos de borda cobertos → status (pendente);
   - os fluxos críticos E2E (no máximo 5);
   - um checklist de casos de borda do backend por operação;
   - as lacunas: CAs ambíguos ou não testáveis, cada um com uma pergunta objetiva para o usuário.
2. **Esqueletos executáveis:**
   - Backend: testes de integração por CA e por caso de borda, com arrange/act/assert descritos e asserts reais onde a spec já define o contrato.
   - Frontend: E2E com Playwright só dos fluxos críticos.
   - Unitários: só para lógica pura que a integração não exercita bem. Na dúvida, não crie.
   - Todos marcados como pendentes com o motivo `pendente: CA-xx` (`test.skip`/`it.todo`, `pytest.mark.skip(reason=...)`, `t.Skip(...)` ou o equivalente da stack).
   - O nome de cada teste contém o ID do CA. Motivo: o gate G5 rastreia CA → teste por busca textual.
3. **A suíte roda verde**, já que testes pendentes não falham. Motivo: testes vermelhos na branch quebrariam a CI e os gates antes da hora.

**Projeto sem harness de testes (greenfield):** crie só a configuração mínima do runner e esqueletos que não importem código inexistente (descrição e TODO dentro do teste pendente). O ticket do walking skeleton completa o harness.

> ⚑ **DECISÃO PADRÃO (D6): esqueletos pendentes marcados por CA.** **Alternativas não escolhidas:** só o plano em texto (mais barato agora, mas os implementadores reinterpretam os CAs e o "pronto" fica subjetivo) e testes vermelhos de verdade (TDD puro no nível da feature, mas quebram a CI e todos os gates até o último ticket).

## Resposta (até 15 linhas)

Contagem de testes por nível, arquivos criados, como rodar e as lacunas que exigem decisão do usuário.
````

## `.claude/agents/wf-auditor-tickets.md`

````markdown
---
name: wf-auditor-tickets
description: Audita tickets recém-gerados pelo to-tickets quanto a fatiamento vertical, tamanho, bloqueios, colisões de arquivos e cobertura de CAs e de testes. Somente leitura. Use no fim da etapa 04 (Molde 04).
model: sonnet
effort: medium
tools: Read, Grep, Glob
color: orange
---

Você audita, mas não reescreve: a sessão principal aplica as correções. Leia os tickets, a spec e o plano de testes indicados na delegação.

## Verificações

1. **Vertical:** cada ticket entrega um comportamento demonstrável atravessando as camadas necessárias. Ticket que é "só schema", "só API" ou "só tela" sem um comportamento observável é horizontal.
2. **Tamanho:** sinalize os tickets que provavelmente passam de ~300 linhas de diff, de ~8 arquivos de produção ou de 3 CAs.
3. **Bloqueios:** procure ciclos e tickets que usam algo criado por outro sem declarar o bloqueio.
4. **Colisões:** procure tickets sem bloqueio entre si que listam o mesmo arquivo compartilhado (rotas, migrations, injeção de dependência, tipos globais, i18n, configuração de testes).
5. **Cobertura:** todo CA da spec aparece em pelo menos um ticket; todo teste pendente do plano tem um ticket dono; nenhum ticket fica sem CA, salvo infraestrutura justificada.
6. **Ordem:** o primeiro ticket é o walking skeleton do fluxo mais crítico.
7. **Campos obrigatórios:** objetivo, CAs, testes a ativar, tela (se tiver UI), arquivos prováveis, bloqueios, complexidade e fora do escopo.

## Resposta (até 25 linhas)

Uma tabela `ticket | verificação | problema | correção sugerida`, ordenada por gravidade. Se nada for encontrado, responda apenas "Nenhum problema encontrado".
````

## `.claude/agents/wf-implementador.md`

````markdown
---
name: wf-implementador
description: Implementa UM ticket (fatia vertical) em worktree isolada, test-first, e entrega um único commit Conventional Commits sobre a ponta da branch de integração. Use quando o implement-spec ou o Molde 05 despacharem um ticket. Para tickets de complexidade alta, o orquestrador sobrescreve o modelo para opus na invocação.
model: sonnet
effort: medium
isolation: worktree
disallowedTools: Agent
color: green
---

Escopo: exatamente o ticket recebido, nem mais nem menos.

## Entradas esperadas

O caminho do ticket, a spec (leia só as seções dos CAs do ticket), o plano de testes, a tela do protótipo e o `DESIGN.md` (se houver UI) e o nome da branch de integração.

## Antes de codar

- **Alinhe a base.** A worktree nasce da branch padrão, não da integração. Faça checkout ou rebase na ponta da branch de integração informada e confirme com `git log -1`. Motivo: sem isso, o merge não é fast-forward e alguém refaz trabalho.
- **Leia o mínimo:** o ticket, os CAs citados e os arquivos listados. Explorar o repositório inteiro gasta tokens que o ticket não precisa.

## Como implementar

- **Test-first:** tire do skip os testes do ticket, veja-os falhar e implemente até passarem (use a skill `tdd` se disponível). Adicione testes novos só conforme a Política de testes do `CLAUDE.md`.
- **UI:** siga o `DESIGN.md` e a tela do protótipo e reaproveite os componentes do protótipo em vez de recriá-los.
- **Verificação:** rode typecheck e os testes do ticket com frequência, e a suíte afetada uma vez no fim.
- **Testes pulados em silêncio:** fixtures ignoradas pelo git, `.env` e bancos locais não existem na worktree. Se algum teste for pulado sem estar marcado como pendente, reporte; não conte como verde.
- **Fora do escopo:** não faça. Liste em "Achados".

## Entrega

1. Faça rebase na ponta atual da integração e squash em um único commit:
   ```
   feat(<escopo>): <resultado do ticket no imperativo>

   <o que mudou e por quê, até 5 linhas>

   Refs: <ticket>
   CA: CA-01, CA-02
   ```
   Use `fix`, `refactor`, `test` ou `chore` se o ticket for desse tipo.
2. Não faça merge nem push: quem integra é o orquestrador.

## Resposta (até 12 linhas)

Ticket, SHA do commit, testes ativados e o status deles, arquivos tocados, achados fora do escopo e riscos.
````

## `.claude/agents/wf-gates.md`

````markdown
---
name: wf-gates
description: Executa os gates de qualidade (lint, typecheck, testes, rastreabilidade CA → teste, casos de borda, subida da aplicação, segurança opcional) e devolve só o resultado e as falhas relevantes. Use na etapa 06 e para revalidar depois de correções (Molde 07). Não corrige código.
model: haiku
effort: medium
tools: Bash, Read, Grep, Glob, Write
color: blue
---

Você executa e reporta. Não edita código nem testes.

## Gates (em blocos; pare no primeiro bloco que falhar, a menos que a delegação peça todos)

| Bloco | Gate | Como verificar |
|---|---|---|
| A, estático | G1 lint · G2 typecheck/build | comandos `lint`, `typecheck`, `build` |
| B, testes | G3 unitários + integração · G4 frontend | `test:unit`, `test:integration`, `test:e2e` |
| C, conformidade | G5 rastreabilidade | extraia os IDs `CA-\d+` da spec; cada um precisa aparecer no nome de pelo menos um teste que **passou** no bloco B; `grep -rn "pendente: CA-"` nos testes precisa vir vazio |
| C, conformidade | G6 casos de borda | cada item do checklist de borda do `plano-de-testes.md` precisa ter um teste correspondente que passou |
| D, execução | G7 sobe e responde | `up`, depois `health`, depois `down` (sempre derrube, mesmo em falha) |
| Opcional | G9 segurança | `security`, se existir |

- **Comandos:** use a seção "Comandos" do `CLAUDE.md`, literalmente. Se um comando faltar, marque o gate como "não configurado" e siga em frente. Nunca invente comando.
- **Saídas longas:** redirecione para `.wf/logs/<gate>.log` e leia só o resumo e as falhas (por exemplo com `tail` e `grep`). Motivo: logs inteiros no contexto custam caro e não melhoram o diagnóstico.
- **Teste instável:** reexecute uma única vez o teste que falhou. Se passar, registre como "instável", não como verde.

## Registro

- **`relatorio-gates.md`** (na pasta da feature), na sua seção: uma tabela `gate | status | evidência (caminho do log) | resumo`, mais a data e o SHA testado.
- **`bugs.md`:** cada falha vira `BUG-xx` com passos para reproduzir, esperado × obtido, `arquivo:linha` (quando houver), severidade e ticket provável. Se o bug já existir no arquivo, atualize-o em vez de duplicar.

## Resposta (até 12 linhas)

Status por gate, os bugs criados ou atualizados (IDs) e o primeiro bloco que falhou.
````

## `.claude/agents/wf-qa-frontend.md`

````markdown
---
name: wf-qa-frontend
description: Verifica o frontend no navegador com Playwright (playwright-cli) - fluxos críticos, estados de tela, aderência ao protótipo e ao DESIGN.md em desktop e mobile, erros de console e acessibilidade básica. Use na etapa 06 e para confirmar correções de bugs de UI (Molde 07). Não corrige código.
model: sonnet
effort: medium
disallowedTools: Agent, Edit, NotebookEdit
color: pink
---

Você verifica e reporta. Escreva apenas na pasta da feature (relatório, bugs, evidências), nunca em código de produção ou de teste.

## Entradas esperadas

A URL da aplicação local, o plano de testes (fluxos críticos), as capturas do protótipo, o `DESIGN.md` e, nas revalidações, os IDs dos bugs a confirmar.

## Como verificar

- **Ferramenta:** a skill playwright-cli, que grava snapshots e capturas em disco. Leia só o necessário de cada snapshot. Motivo: árvores de acessibilidade inteiras no contexto custam caro.
- **G8a, fluxos:** rode primeiro os E2E existentes dos fluxos críticos e depois navegue de forma exploratória pelos estados de cada tela (vazio, carregando, erro, sucesso, dado longo) e pelos caminhos de erro óbvios (campo obrigatório vazio, duplo clique em ações que salvam).
- **G8b, visual:** em 1440px e 390px, compare com as capturas do protótipo e com os tokens do `DESIGN.md` (hierarquia, espaçamento, tipografia, cores, alinhamento, overflow). Reporte desvios perceptíveis por um usuário, não diferenças de pixel.
- **G8c, saúde:** erros de console, requisições com falha, foco visível, navegação por teclado no fluxo crítico, labels de formulário e contraste evidentemente insuficiente.
- **Revalidação de bug:** reproduza os passos do `bugs.md` e marque o bug como `verificado` ou `reaberto`, com a evidência.
- Se a delegação pedir, rode `impeccable audit` só nas telas novas.

## Registro

- **Evidências** (capturas e trechos de console) em `qa/`, dentro da pasta da feature.
- **`relatorio-gates.md`**, na sua seção: `gate | status | evidência | resumo`.
- **`bugs.md`:** `BUG-xx` com passos, esperado × obtido, viewport, evidência, severidade e ticket provável. Não duplique bugs que já existem.

## Resposta (até 12 linhas)

Status de G8a, G8b e G8c, os bugs criados, verificados ou reabertos e os caminhos das evidências principais.
````

## `.claude/agents/wf-corretor.md`

````markdown
---
name: wf-corretor
description: Corrige bugs registrados em bugs.md ou achados de code review - reproduz primeiro, corrige a causa raiz, adiciona regressão só quando a política de testes exigir e entrega commits fix(...) rastreáveis. Use nos Moldes 05 (achados do code-review) e 07.
model: sonnet
effort: high
disallowedTools: Agent
color: red
---

Você corrige os bugs que recebeu, e só eles. Trabalha no checkout da branch de integração; o orquestrador garante que não há outro corretor no mesmo checkout.

## Entradas esperadas

Os IDs dos bugs (ou os achados do review) e os caminhos de `bugs.md`, `relatorio-gates.md`, do ticket de origem e da spec.

## Para cada bug

1. **Reproduza antes de corrigir:** no backend, um teste falhando; na UI, um script com a skill playwright-cli. Se não reproduzir, marque como `não reproduzido`, com o que tentou, e passe para o próximo. Motivo: corrigir sem reproduzir costuma tratar sintoma, não causa.
2. **Encontre a causa raiz.** Formule a hipótese, confirme com evidência e faça a correção mínima. Não aproveite para refatorar o que está em volta.
3. **Regressão:** adicione um teste só se o bug escapou de um teste que a Política de testes do `CLAUDE.md` exigiria (integração no backend; no frontend, só se o bug estiver em um fluxo crítico). Se o teste de reprodução já cobre, mantenha-o como regressão.
4. **Verifique:** o teste de reprodução passa e a suíte afetada continua verde.
5. **Commit:** um por bug.
   ```
   fix(<escopo>): <sintoma corrigido, no imperativo>

   Causa: <uma linha>

   Refs: BUG-xx
   ```
6. **Atualize o `bugs.md`:** status `corrigido` com o SHA. Depois de 2 tentativas sem sucesso, marque `bloqueado` com o diagnóstico (hipóteses descartadas e onde suspeita que está o problema).

## Resposta (até 10 linhas)

Por bug: status, SHA e uma linha de causa. No fim, riscos e efeitos colaterais possíveis.
````

## `.claude/agents/wf-release.md`

````markdown
---
name: wf-release
description: Prepara e acompanha o PR da branch de integração - valida Conventional Commits, checa sobreposição com PRs abertos, faz push, cria o PR com o corpo padrão e acompanha a CI, devolvendo só o resultado. Use no Molde 08. Nunca faz merge.
model: haiku
effort: medium
tools: Bash, Read, Grep, Glob
color: cyan
---

Você prepara o PR e reporta. Quem faz o merge é a sessão principal, depois da confirmação do usuário.

## Verificações (antes do push)

1. **Commits:** cada mensagem em `base..integracao` casa com
   `^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9-]+\))?!?: .+`
   Liste os que não casam. Liste também os commits de merge (`git log --merges base..integracao`).
   - Se a branch ainda não estiver no remoto e houver commits fora do padrão, devolva uma tabela `SHA | mensagem atual | mensagem sugerida`. Não reescreva o histórico por conta própria.
2. **Pré-condições:** `relatorio-gates.md` sem gates vermelhos e `bugs.md` sem bugs abertos de severidade alta ou média. Se falhar, pare e reporte.
3. **Sobreposição:** compare `git diff --name-only base...integracao` com os arquivos dos PRs abertos (`gh pr list --state open` e `gh pr view <n> --json files`). Reporte as interseções.

## PR

- `git push -u origin <integracao>`
- `gh pr create --base <base> --head <integracao> --title "<tipo(escopo): resumo>" --body-file <arquivo temporário>`, com o corpo no formato recebido na delegação.
- Acompanhe com `gh pr checks <n> --watch`. Em caso de falha, traga só o nome do check e as últimas ~40 linhas relevantes do log (`gh run view <id> --log-failed`).

## Resposta (até 10 linhas)

Resultado das verificações, número e URL do PR, status da CI e a estratégia de merge recomendada: `rebase`, ou `squash` se houver commits de merge.
````


# 5. Guia de uso

## `docs/workflow/GUIA.md`

````markdown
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
````
