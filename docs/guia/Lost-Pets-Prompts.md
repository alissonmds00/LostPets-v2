# Lost Pets: prompts para copiar

Companheiro do `Lost-Pets-Guia-Workflow.pdf`. Copie daqui: copiar texto de PDF insere quebras de linha.

## Sessão 0 · prompt de concepção do produto

```text
Objetivo: conceber o produto Lost Pets inteiro antes de qualquer feature: visão, escopo do MVP, arquitetura, direção de design e roadmap. Não escreva código, spec nem tickets nesta sessão.

Leia LostPets.md (a ideia). Projeto de portfólio, desenvolvedor solo.
Já decidido: NestJS, Next.js, Tailwind, PostgreSQL, monólito modular, PWA, ViaCEP na opção manual com cadastro manual quando ele estiver indisponível.

COMO ENTREVISTAR
- Perguntas em blocos curtos, cada uma com a sua resposta recomendada e o porquê.
- Em cada decisão de arquitetura, apresente 2 ou 3 opções com prós, contras e quando cada uma venceria. Quem escolhe sou eu. Quero aprender arquitetura.
- Decisão difícil de reverter, surpreendente e com tradeoff real vira ADR (docs/adr/_modelo-adr.md). As demais, uma linha no registro leve de docs/adr/README.md.
- Registre os termos de domínio no GLOSSARY.md assim que forem resolvidos.
- Antes de afirmar o que uma biblioteca ou API externa oferece, confira na documentação atual.

COBRIR OBRIGATORIAMENTE
1. Problema, usuários, métrica de sucesso, o que fica dentro e fora do MVP.
2. Fotos dos pets: upload, armazenamento, limites e moderação.
3. Localização: o ViaCEP não devolve coordenadas, então como geocodificar para o filtro por raio? Quanto da localização aparece na página pública?
4. Contato: o que é revelado, a quem, com que limite contra raspagem de dados.
5. Auditoria: quais eventos, quem consulta, por quanto tempo.
6. Notificações: canal (web push, e-mail), consentimento, limitações de PWA no iOS.
7. Ciclo de vida do anúncio (ativo, resolvido, expirado, denunciado) e LGPD (consentimento, exclusão de conta, retenção).
8. Arquitetura: organização do repositório, fronteiras dos módulos do monólito, ORM e migrations, consultas geográficas, autenticação, comunicação entre módulos, tarefas assíncronas, armazenamento de imagens, deploy e observabilidade.
9. Design: público e situação de uso, personalidade em 3 adjetivos, tom de voz, referências e anti-referências, tema, dispositivos prioritários, acessibilidade (WCAG 2.2 AA). Proponha 2 ou 3 direções visuais descritas em palavras para eu escolher.
10. Roadmap: features em fatias verticais, cada uma pequena o bastante para uma passada pelos moldes 01 a 08. A primeira é o esqueleto ponta a ponta.

DEPOIS DA MINHA CONFIRMAÇÃO
1. docs/produto/descoberta.md (até 200 linhas): visão, escopo, requisitos, decisões com links para os ADRs, contexto de design e pendências.
2. docs/produto/roadmap.md: features em ordem, com slug, o que entrega, dependências e status.
3. PRODUCT.md com o comando init da skill impeccable (se não conseguir invocar, peça que eu digite /impeccable:impeccable init).
4. Rode a skill sincronizar-docs passando docs/produto.
5. Liste os arquivos criados.
```

## Somente se precisar compactar

```text
/compact Preserve: decisões tomadas e seus motivos, critérios de aceite já fechados, o ramo da entrevista em que paramos, pendências e os caminhos dos arquivos já gravados. Descarte: saídas de ferramentas, o relatório do explorador e conteúdo de arquivos que podem ser relidos.
```

## Passo 01 · prompt

```text
Objetivo: transformar a ideia abaixo em um entendimento compartilhado que seja suficiente para gerar a spec sem uma nova entrevista. Ao final precisam existir requisitos testáveis, critérios de aceite, decisões de arquitetura registradas e o contexto de design para o impeccable.

Feature: Listagem pública de pets (slug: listagem-publica)
Pasta da feature: docs/specs/listagem-publica
Tem frontend: sim
Restrições já conhecidas: NestJS (API na porta 3001), Next.js + Tailwind (web na porta 3000), PostgreSQL via Docker Compose, monólito modular, PWA. As decisões já registradas em docs/produto/descoberta.md e docs/adr/ valem e não devem ser reabertas.
Ideia bruta:
Primeira fatia do Lost Pets (esqueleto ponta a ponta). Um visitante não autenticado vê a lista de pets (perdidos, encontrados e para doação) e abre o detalhe de um deles. Os dados vêm do PostgreSQL, carregados por um seed. O contato do anunciante não aparece para quem não está autenticado.
Inclui a fundação do repositório: monorepo com apps/web e apps/api, Docker Compose, migrations, lint, typecheck, testes, endpoint de health e CI no GitHub Actions.
Fora desta feature: login, publicação de anúncios, pedido de contato, filtro por raio, notificações e instalação como PWA.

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
1. Escreva docs/specs/listagem-publica/descoberta.md com até 150 linhas: requisitos, critérios de aceite, casos de borda, fluxos E2E, contexto de design, decisões (com links para os ADRs) e pendências. Esse arquivo é o checkpoint que permite limpar a sessão sem perder informação.
2. Crie docs/specs/listagem-publica/ESTADO.md a partir de docs/workflow/templates/ESTADO.md e marque a etapa 01 como concluída.
3. Se houver frontend, gere o PRODUCT.md com o comando init da skill impeccable, alimentando-o com o bloco 8 do descoberta.md e perguntando só o que faltar. Se você não conseguir invocar a skill, peça que eu digite "/impeccable init".
4. Rode a skill sincronizar-docs passando docs/specs/listagem-publica para criar ou atualizar o CLAUDE.md e o README.md.
5. Responda apenas com a lista de arquivos criados ou alterados e o próximo passo: Molde 02, nesta mesma sessão.
```

## Passo 02 · prompt

```text
Gere a spec de Listagem pública de pets a partir do entendimento desta conversa e de docs/specs/listagem-publica/descoberta.md, sem reentrevistar. Só me pergunte algo se encontrar uma contradição entre a conversa e os arquivos.

A spec precisa:
- Dar a cada critério de aceite um ID estável (CA-01, CA-02, ...) e ligar cada requisito aos seus CAs. Motivo: tickets, testes e o gate de rastreabilidade referenciam esses IDs por busca textual.
- Descrever comportamento observável (entradas, saídas, erros, estados), não implementação. O "como" fica nos tickets e no código.
- Listar os casos de borda do backend por operação ou endpoint, cada um ligado a um CA.
- Se houver frontend, listar as telas e, para cada uma, os estados vazio, carregando, erro e sucesso.
- Referenciar os ADRs pelo caminho em vez de repetir o conteúdo deles.
- Ter uma seção explícita "Fora do escopo".

Depois de publicar:
1. Releia a spec contra o descoberta.md e me aponte, em até 5 linhas, qualquer requisito, CA ou caso de borda que tenha sumido ou mudado de sentido.
2. Atualize docs/specs/listagem-publica/ESTADO.md: caminho da spec e etapa 02 concluída.
3. Não limpe nem compacte a sessão: as etapas 03 e 04 usam este contexto.
```

## Passo 03 · prompt

```text
Etapa 03 de Listagem pública de pets: protótipo de design e testes de aceitação, a partir da spec em .scratch/listagem-publica/spec.md.

Despache na mesma mensagem, em paralelo, passando caminhos de arquivo em vez de colar conteúdo:

1. wf-designer-testes
   Entradas: .scratch/listagem-publica/spec.md, docs/specs/listagem-publica/descoberta.md e CLAUDE.md (política de testes, comandos e stack).
   Resultado esperado: docs/specs/listagem-publica/plano-de-testes.md e esqueletos executáveis marcados como pendentes ("pendente: CA-xx"), com a suíte rodando verde.

2. wf-prototipista (somente se tem_frontend = sim)
   Entradas: .scratch/listagem-publica/spec.md (telas e estados), PRODUCT.md, DESIGN.md (se existir) e CLAUDE.md (stack de frontend).
   Destino: código em apps/web/src/prototype/listagem-publica e capturas em docs/specs/listagem-publica/prototipo/.
   Resultado esperado: protótipo navegável com dados mockados, DESIGN.md criado ou atualizado e capturas desktop e mobile de cada tela.

Peça a cada um uma resposta de no máximo 15 linhas: arquivos criados, decisões tomadas e dúvidas abertas.

Quando os dois terminarem:
- Me mostre o caminho das capturas e o comando para abrir o protótipo, e espere a minha aprovação. Para ajustes, redespache o wf-prototipista com o meu feedback literal e os mesmos caminhos (ele não guarda memória entre chamadas).
- Se o plano de testes apontar algum CA ambíguo ou não testável, me pergunte agora. Corrigir isso antes dos tickets custa muito menos do que depois.
- Atualize docs/specs/listagem-publica/ESTADO.md com os caminhos dos artefatos e a etapa 03 concluída.
- Não limpe nem compacte: a próxima etapa (to-tickets) usa esta sessão.
```

## Passo 04 · prompt

```text
Quebre a spec .scratch/listagem-publica/spec.md em tickets para implementação por subagents em paralelo.

FATIAMENTO
- Vertical (tracer bullets): cada ticket atravessa as camadas de que precisa (dados → API → UI → testes) e pode ser demonstrado sozinho. Não aceito ticket por camada ("todo o schema", "toda a API"). Motivo: fatias horizontais só funcionam quando tudo termina, o que impede verificação incremental e paralelismo útil.
- O primeiro ticket é o esqueleto ponta a ponta (walking skeleton) do fluxo mais crítico, para validar a arquitetura cedo.
- Granularidade-alvo: até ~300 linhas de diff, até ~8 arquivos de produção e de 1 a 3 CAs por ticket.
- Para refatorações que atravessam o código inteiro, use expandir → migrar em lotes → contrair.

CADA TICKET CONTÉM
- Objetivo em uma frase e os IDs dos CAs da spec que ele satisfaz.
- Os testes pendentes do docs/specs/listagem-publica/plano-de-testes.md que ele deve ativar (caminho e nome).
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
2. Atualize docs/specs/listagem-publica/ESTADO.md: caminho dos tickets, a tabela de tickets (ID e complexidade), etapa 04 concluída e próximo passo "Molde 05".
3. Termine respondendo apenas: "Pronto. Rode /rename listagem-publica-planejamento e /clear."
```

## Passo 05 · prompt, modo A (paralelo, padrão)

```text
Implemente a spec .scratch/listagem-publica/spec.md usando os tickets em .scratch/listagem-publica/issues/. Estado e caminhos: docs/specs/listagem-publica/ESTADO.md.
Branch de integração: feat/listagem-publica. Se ela não existir, crie a partir de main.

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
- Mande os achados para o subagent wf-corretor, em no máximo 2 rodadas. O que sobrar vira item em docs/specs/listagem-publica/bugs.md.
- Não abra PR; isso é da etapa 08.
- Atualize o ESTADO.md (etapa 05) e responda em até 15 linhas: tickets concluídos, tickets com falha e pendências.
```

## Passo 05 · instrução de compactação

```text
/compact Preserve: branch de integração e SHA atual, tickets integrados, em andamento, com falha e bloqueados (com motivo), e o caminho do ESTADO.md. Descarte: relatórios completos dos implementadores, saídas de testes e diffs.
```

## Passo 05 · prompt, modo B (um ticket)

```text
Implemente o ticket .scratch/listagem-publica/issues/NN-nome-do-ticket.md da spec .scratch/listagem-publica/spec.md. Estado: docs/specs/listagem-publica/ESTADO.md. Branch: feat/listagem-publica.
Leia só o ticket, os CAs que ele cita, os testes que ele deve ativar e os arquivos que ele lista.
Pronto significa: os testes do ticket fora do skip e passando, a suíte afetada verde e um único commit Conventional Commits com "Refs: <ticket>" e "CA: CA-xx".
Siga a Política de testes do CLAUDE.md. Fora do escopo: não faça, só liste.
Ao terminar, atualize a linha do ticket no ESTADO.md e responda em até 8 linhas.
```

## Passo 06 · prompt

```text
Etapa 06 de Listagem pública de pets: verificar a branch feat/listagem-publica com gates e testes. Estado: docs/specs/listagem-publica/ESTADO.md.

1. Despache o wf-gates com a branch, o ESTADO.md, a spec e o plano de testes. Ele roda os gates em blocos, do mais barato ao mais caro, e para no primeiro bloco que falhar. Motivo: não faz sentido gastar E2E em código que nem compila.
   Bloco A, estático: G1 formatação e lint · G2 typecheck e build
   Bloco B, testes: G3 unitários e integração do backend · G4 testes indispensáveis do frontend
   Bloco C, conformidade: G5 rastreabilidade (todo CA da spec tem pelo menos um teste passando que cita o seu ID, e não sobrou nenhum "pendente: CA-") · G6 os casos de borda do backend previstos no plano existem e passam
   Bloco D, execução: G7 a aplicação sobe e responde (comandos "up" e "health" do CLAUDE.md), depois é derrubada
   Opcional: G9 segurança, se existir o comando "security" no CLAUDE.md
   Os comandos vêm da seção "Comandos" do CLAUDE.md. Se um comando faltar, o gate fica como "não configurado"; nada de inventar comando.

2. Se tem_frontend = sim e o bloco D passou, despache o wf-qa-frontend com http://localhost:3000, o plano de testes (fluxos críticos), as capturas do protótipo e o DESIGN.md. Com Playwright, ele:
   G8a percorre os fluxos críticos e os estados de cada tela (vazio, carregando, erro, sucesso);
   G8b confere a aderência visual ao protótipo e ao DESIGN.md em desktop (1440px) e mobile (390px);
   G8c verifica erros de console, requisições com falha e acessibilidade básica.

3. Os dois escrevem a sua seção em docs/specs/listagem-publica/relatorio-gates.md e registram cada falha em docs/specs/listagem-publica/bugs.md como BUG-xx, com passos, esperado × obtido, evidência, severidade (alta, média ou baixa) e ticket provável.

4. Atualize o ESTADO.md e responda em até 10 linhas: gates verdes e vermelhos, número de bugs por severidade e o próximo molde (07 se houver bug, 08 se estiver tudo verde).
```

## Passo 07 · prompt

```text
Etapa 07: corrigir os bugs abertos em docs/specs/listagem-publica/bugs.md na branch feat/listagem-publica.

1. Agrupe os bugs por área e pelos arquivos que provavelmente envolvem. Ordene por severidade e depois por dependência entre eles.
2. Para cada grupo, despache o wf-corretor, um por vez. Paralelo só se os conjuntos de arquivos forem disjuntos e cada corretor estiver em worktree própria. Passe os IDs dos bugs e os caminhos de bugs.md, relatorio-gates.md, do ticket de origem e da spec.
   O corretor precisa: reproduzir antes de corrigir (teste falhando no backend, script Playwright na UI); corrigir a causa raiz; adicionar teste de regressão só quando o bug escapou de um teste que a Política de testes do CLAUDE.md exigiria; e fazer um commit "fix(escopo): ..." com o rodapé "Refs: BUG-xx".
3. Para bugs de frontend, depois da correção, despache o wf-qa-frontend em http://localhost:3000 só para os fluxos afetados, para confirmar no navegador com Playwright.
4. Rode o wf-gates de novo só nos blocos afetados por cada rodada. Antes de encerrar, rode uma vez completa.
5. Limite de 3 rodadas. Se um bug persistir, pare, marque-o como "bloqueado" em bugs.md com o diagnóstico e me pergunte como seguir.
6. Atualize o bugs.md (status e commit de cada bug) e o ESTADO.md (etapa 07). Responda em até 10 linhas: bugs corrigidos, bugs bloqueados e o estado dos gates.
```

## Passo 07 · instrução de compactação

```text
/compact Preserve: rodada atual (1, 2 ou 3), status de cada BUG-xx com o SHA da correção, bugs bloqueados com diagnóstico, gates ainda vermelhos e o caminho do ESTADO.md. Descarte: logs, saídas de testes, snapshots do navegador e diffs.
```

## Passo 08 · prompt

```text
Etapa 08: abrir o PR de feat/listagem-publica para main e fazer o merge. Estado: docs/specs/listagem-publica/ESTADO.md.

1. Despache o wf-release para:
   a) confirmar que todos os commits de main..feat/listagem-publica seguem Conventional Commits e listar os commits de merge, se houver;
   b) confirmar que docs/specs/listagem-publica/relatorio-gates.md está todo verde e que docs/specs/listagem-publica/bugs.md não tem bugs abertos de severidade alta ou média;
   c) listar PRs abertos que tocam os mesmos arquivos desta branch, para evitar sobreposição;
   d) fazer o push e criar o PR com o corpo no formato abaixo;
   e) acompanhar a CI e devolver só o resultado e, em caso de falha, o trecho relevante do log.
   Se (a) encontrar commits fora do padrão e a branch ainda não estiver no remoto, peça a ele uma lista de reescrita sugerida e me mostre antes de reescrever qualquer coisa.
2. Se (b) ou a CI falharem, registre o problema em bugs.md e pare: o caminho é voltar ao Molde 07. Não corrija nada nesta etapa.
3. Com a CI verde, me mostre o título, o número do PR e a estratégia de merge (rebase, ou squash se houver commits de merge) e espere a minha confirmação explícita.
4. Depois que eu confirmar: gh pr merge <número> --rebase --delete-branch (ou --squash, com o título do PR no formato Conventional Commits).
5. Depois do merge: marque os tickets como resolvidos no tracker, rode "git worktree prune", marque a etapa 08 como concluída no ESTADO.md e, se a feature mudou comandos, stack ou decisões, rode a skill sincronizar-docs com docs/specs/listagem-publica.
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

## Passo 01 das próximas features

### F2 · Autenticação (`autenticacao`)

```text
Objetivo: transformar a ideia abaixo em um entendimento compartilhado que seja suficiente para gerar a spec sem uma nova entrevista. Ao final precisam existir requisitos testáveis, critérios de aceite, decisões de arquitetura registradas e o contexto de design para o impeccable.

Feature: Autenticação (slug: autenticacao)
Pasta da feature: docs/specs/autenticacao
Tem frontend: sim
Restrições já conhecidas: NestJS (API na porta 3001), Next.js + Tailwind (web na porta 3000), PostgreSQL via Docker Compose, monólito modular, PWA. As decisões já registradas em docs/produto/descoberta.md e docs/adr/ valem e não devem ser reabertas.
Ideia bruta:
Cadastro, login, logout e sessão. Rotas protegidas na API e na web. Base para os anúncios e o contato. Registrar na auditoria o que a Sessão 0 decidiu.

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
1. Escreva docs/specs/autenticacao/descoberta.md com até 150 linhas: requisitos, critérios de aceite, casos de borda, fluxos E2E, contexto de design, decisões (com links para os ADRs) e pendências. Esse arquivo é o checkpoint que permite limpar a sessão sem perder informação.
2. Crie docs/specs/autenticacao/ESTADO.md a partir de docs/workflow/templates/ESTADO.md e marque a etapa 01 como concluída.
3. Se houver frontend, gere o PRODUCT.md com o comando init da skill impeccable, alimentando-o com o bloco 8 do descoberta.md e perguntando só o que faltar. Se você não conseguir invocar a skill, peça que eu digite "/impeccable init".
4. Rode a skill sincronizar-docs passando docs/specs/autenticacao para criar ou atualizar o CLAUDE.md e o README.md.
5. Responda apenas com a lista de arquivos criados ou alterados e o próximo passo: Molde 02, nesta mesma sessão.
```

### F3 · Publicação de anúncio (`publicar-pet`)

```text
Objetivo: transformar a ideia abaixo em um entendimento compartilhado que seja suficiente para gerar a spec sem uma nova entrevista. Ao final precisam existir requisitos testáveis, critérios de aceite, decisões de arquitetura registradas e o contexto de design para o impeccable.

Feature: Publicação de anúncio (slug: publicar-pet)
Pasta da feature: docs/specs/publicar-pet
Tem frontend: sim
Restrições já conhecidas: NestJS (API na porta 3001), Next.js + Tailwind (web na porta 3000), PostgreSQL via Docker Compose, monólito modular, PWA. As decisões já registradas em docs/produto/descoberta.md e docs/adr/ valem e não devem ser reabertas.
Ideia bruta:
Usuário autenticado publica um pet perdido, encontrado ou para doação, com fotos. Localização atual do aparelho ou endereço manual via ViaCEP, com preenchimento manual quando o ViaCEP falhar. Editar e encerrar o próprio anúncio.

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
1. Escreva docs/specs/publicar-pet/descoberta.md com até 150 linhas: requisitos, critérios de aceite, casos de borda, fluxos E2E, contexto de design, decisões (com links para os ADRs) e pendências. Esse arquivo é o checkpoint que permite limpar a sessão sem perder informação.
2. Crie docs/specs/publicar-pet/ESTADO.md a partir de docs/workflow/templates/ESTADO.md e marque a etapa 01 como concluída.
3. Se houver frontend, gere o PRODUCT.md com o comando init da skill impeccable, alimentando-o com o bloco 8 do descoberta.md e perguntando só o que faltar. Se você não conseguir invocar a skill, peça que eu digite "/impeccable init".
4. Rode a skill sincronizar-docs passando docs/specs/publicar-pet para criar ou atualizar o CLAUDE.md e o README.md.
5. Responda apenas com a lista de arquivos criados ou alterados e o próximo passo: Molde 02, nesta mesma sessão.
```

### F4 · Contato e auditoria (`contato-auditoria`)

```text
Objetivo: transformar a ideia abaixo em um entendimento compartilhado que seja suficiente para gerar a spec sem uma nova entrevista. Ao final precisam existir requisitos testáveis, critérios de aceite, decisões de arquitetura registradas e o contexto de design para o impeccable.

Feature: Contato e auditoria (slug: contato-auditoria)
Pasta da feature: docs/specs/contato-auditoria
Tem frontend: sim
Restrições já conhecidas: NestJS (API na porta 3001), Next.js + Tailwind (web na porta 3000), PostgreSQL via Docker Compose, monólito modular, PWA. As decisões já registradas em docs/produto/descoberta.md e docs/adr/ valem e não devem ser reabertas.
Ideia bruta:
Somente autenticados obtêm o contato do anunciante. Cada solicitação e interação é auditada, com limite contra coleta em massa.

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
1. Escreva docs/specs/contato-auditoria/descoberta.md com até 150 linhas: requisitos, critérios de aceite, casos de borda, fluxos E2E, contexto de design, decisões (com links para os ADRs) e pendências. Esse arquivo é o checkpoint que permite limpar a sessão sem perder informação.
2. Crie docs/specs/contato-auditoria/ESTADO.md a partir de docs/workflow/templates/ESTADO.md e marque a etapa 01 como concluída.
3. Se houver frontend, gere o PRODUCT.md com o comando init da skill impeccable, alimentando-o com o bloco 8 do descoberta.md e perguntando só o que faltar. Se você não conseguir invocar a skill, peça que eu digite "/impeccable init".
4. Rode a skill sincronizar-docs passando docs/specs/contato-auditoria para criar ou atualizar o CLAUDE.md e o README.md.
5. Responda apenas com a lista de arquivos criados ou alterados e o próximo passo: Molde 02, nesta mesma sessão.
```

### F5 · Busca por raio (`busca-por-raio`)

```text
Objetivo: transformar a ideia abaixo em um entendimento compartilhado que seja suficiente para gerar a spec sem uma nova entrevista. Ao final precisam existir requisitos testáveis, critérios de aceite, decisões de arquitetura registradas e o contexto de design para o impeccable.

Feature: Busca por raio (slug: busca-por-raio)
Pasta da feature: docs/specs/busca-por-raio
Tem frontend: sim
Restrições já conhecidas: NestJS (API na porta 3001), Next.js + Tailwind (web na porta 3000), PostgreSQL via Docker Compose, monólito modular, PWA. As decisões já registradas em docs/produto/descoberta.md e docs/adr/ valem e não devem ser reabertas.
Ideia bruta:
Filtrar a listagem por distância a partir da localização informada, inclusive para visitantes.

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
1. Escreva docs/specs/busca-por-raio/descoberta.md com até 150 linhas: requisitos, critérios de aceite, casos de borda, fluxos E2E, contexto de design, decisões (com links para os ADRs) e pendências. Esse arquivo é o checkpoint que permite limpar a sessão sem perder informação.
2. Crie docs/specs/busca-por-raio/ESTADO.md a partir de docs/workflow/templates/ESTADO.md e marque a etapa 01 como concluída.
3. Se houver frontend, gere o PRODUCT.md com o comando init da skill impeccable, alimentando-o com o bloco 8 do descoberta.md e perguntando só o que faltar. Se você não conseguir invocar a skill, peça que eu digite "/impeccable init".
4. Rode a skill sincronizar-docs passando docs/specs/busca-por-raio para criar ou atualizar o CLAUDE.md e o README.md.
5. Responda apenas com a lista de arquivos criados ou alterados e o próximo passo: Molde 02, nesta mesma sessão.
```

### F6 · PWA instalável (`pwa-instalavel`)

```text
Objetivo: transformar a ideia abaixo em um entendimento compartilhado que seja suficiente para gerar a spec sem uma nova entrevista. Ao final precisam existir requisitos testáveis, critérios de aceite, decisões de arquitetura registradas e o contexto de design para o impeccable.

Feature: PWA instalável (slug: pwa-instalavel)
Pasta da feature: docs/specs/pwa-instalavel
Tem frontend: sim
Restrições já conhecidas: NestJS (API na porta 3001), Next.js + Tailwind (web na porta 3000), PostgreSQL via Docker Compose, monólito modular, PWA. As decisões já registradas em docs/produto/descoberta.md e docs/adr/ valem e não devem ser reabertas.
Ideia bruta:
Manifest, service worker, instalação na tela inicial e comportamento offline.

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
1. Escreva docs/specs/pwa-instalavel/descoberta.md com até 150 linhas: requisitos, critérios de aceite, casos de borda, fluxos E2E, contexto de design, decisões (com links para os ADRs) e pendências. Esse arquivo é o checkpoint que permite limpar a sessão sem perder informação.
2. Crie docs/specs/pwa-instalavel/ESTADO.md a partir de docs/workflow/templates/ESTADO.md e marque a etapa 01 como concluída.
3. Se houver frontend, gere o PRODUCT.md com o comando init da skill impeccable, alimentando-o com o bloco 8 do descoberta.md e perguntando só o que faltar. Se você não conseguir invocar a skill, peça que eu digite "/impeccable init".
4. Rode a skill sincronizar-docs passando docs/specs/pwa-instalavel para criar ou atualizar o CLAUDE.md e o README.md.
5. Responda apenas com a lista de arquivos criados ou alterados e o próximo passo: Molde 02, nesta mesma sessão.
```

### F7 · Alertas por raio (`alertas-por-raio`)

```text
Objetivo: transformar a ideia abaixo em um entendimento compartilhado que seja suficiente para gerar a spec sem uma nova entrevista. Ao final precisam existir requisitos testáveis, critérios de aceite, decisões de arquitetura registradas e o contexto de design para o impeccable.

Feature: Alertas por raio (slug: alertas-por-raio)
Pasta da feature: docs/specs/alertas-por-raio
Tem frontend: sim
Restrições já conhecidas: NestJS (API na porta 3001), Next.js + Tailwind (web na porta 3000), PostgreSQL via Docker Compose, monólito modular, PWA. As decisões já registradas em docs/produto/descoberta.md e docs/adr/ valem e não devem ser reabertas.
Ideia bruta:
Usuário define local e raio e é avisado de anúncios novos, pelo canal decidido na Sessão 0, com consentimento e opção de desligar.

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
1. Escreva docs/specs/alertas-por-raio/descoberta.md com até 150 linhas: requisitos, critérios de aceite, casos de borda, fluxos E2E, contexto de design, decisões (com links para os ADRs) e pendências. Esse arquivo é o checkpoint que permite limpar a sessão sem perder informação.
2. Crie docs/specs/alertas-por-raio/ESTADO.md a partir de docs/workflow/templates/ESTADO.md e marque a etapa 01 como concluída.
3. Se houver frontend, gere o PRODUCT.md com o comando init da skill impeccable, alimentando-o com o bloco 8 do descoberta.md e perguntando só o que faltar. Se você não conseguir invocar a skill, peça que eu digite "/impeccable init".
4. Rode a skill sincronizar-docs passando docs/specs/alertas-por-raio para criar ou atualizar o CLAUDE.md e o README.md.
5. Responda apenas com a lista de arquivos criados ou alterados e o próximo passo: Molde 02, nesta mesma sessão.
```
