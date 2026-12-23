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
