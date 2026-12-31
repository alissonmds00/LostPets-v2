# Contato e auditoria: descoberta

Concluída em 2026-12-31. Complementa a [descoberta do produto](../../produto/descoberta.md) e as de [publicar-pet](../publicar-pet/descoberta.md) e [gerir-anuncio](../gerir-anuncio/descoberta.md), cujas decisões continuam valendo. Os termos seguem o [GLOSSARY.md](../../../GLOSSARY.md).

## 1. Problema e sucesso

Os anúncios já guardam um contato, mas ninguém consegue obtê-lo: quem encontrou o pet não tem como falar com quem o perdeu. Liberar o contato sem limite nem registro abriria caminho para coleta em massa e para o golpe do falso resgate.

**Métrica de sucesso:** quem já entrou na conta vai do anúncio à conversa no WhatsApp em 2 toques, "Ver contato" e "Abrir no WhatsApp".

## 2. Escopo

- **Dentro:** pedir e rever o contato; limites; alerta de golpe para os dois lados; página "Quem pediu o contato"; quantidade de pedidos em "Meus anúncios" e em "Este anúncio é seu"; auditoria; versão nova dos termos; contatos dos exemplos com DDD inexistente.
- **Fora:** aviso a cada pedido (`avisos-push`); denúncia (`denuncias`); apagar pedidos e contatos (`conta-e-privacidade`); lista "Contatos que pedi"; botão de ligar; barrar telefone escrito em texto público.

## 3. Requisitos funcionais

| ID | Requisito | Produto |
|---|---|---|
| RF-AM | O usuário pede o contato de um anúncio Ativo e o recebe na hora | RF-15 |
| RF-AN | O usuário revê um contato já liberado | RF-16 |
| RF-AO | Os pedidos têm limite por conta | RF-16 |
| RF-AP | O anunciante vê quem pediu o seu contato, e quantos pedidos houve | RF-17 |
| RF-AQ | Pedido liberado e pedido negado pelo limite são auditados | RF-25 |
| RF-AR | Quem pede e quem anuncia são alertados sobre golpes, e os termos descrevem o pedido de contato | RF-15, RF-06 |

## 4. Critérios de aceite

- **CA-85** (RF-AM) Dado um usuário com o aceite atual e um anúncio Ativo de outra pessoa, quando toca em "Ver contato", então vê na própria página o nome, o número, "Abrir no WhatsApp", com mensagem pronta que cita o título e o link do anúncio, e "Copiar número". O contato nunca vem no HTML da página, em resposta pública nem em logs.
- **CA-86** (RF-AM) Dado quem não tem sessão, quando pede, então a API responde 401, e a web leva a Entrar e volta ao anúncio, sem liberar nada sozinha. Sem o aceite atual, responde 403, e a web leva aos termos. Anúncio próprio, fora do ar ou inexistente é recusado sem efeito.
- **CA-87** (RF-AO) Dado quem já pediu o contato de 5 anúncios distintos nas últimas 24 horas, ou de 20 nos últimos 30 dias, quando pede o de outro, então é recusado, e a tela diz quando poderá pedir de novo. Vale também para administradores e para pedidos simultâneos.
- **CA-88** (RF-AN) Dado um contato já liberado, quando a pessoa volta ao anúncio e toca em "Rever contato", então recebe o contato atual, mesmo com o limite atingido, sem gastá-lo nem criar pedido ou registro. Se o anúncio não estiver mais Ativo, é recusado.
- **CA-89** (RF-AM) Dado um toque duplo ou uma repetição, então há um só pedido e um só registro de auditoria, e as respostas trazem o contato. Em falha do banco ou da auditoria, nada é gravado, o contato não é liberado e o botão passa a "Tentar de novo".
- **CA-90** (RF-AQ) Dado um pedido liberado ou negado pelo limite, então há um registro de auditoria com a conta e o anúncio, sem nome nem número. O do liberado é gravado na mesma transação do pedido. Rever e as demais recusas não geram registro.
- **CA-91** (RF-AP) Dado o anunciante, quando abre "Quem pediu o contato", em qualquer estado do anúncio, então vê primeiro nome e data de cada pedido, do mais recente para o mais antigo, 20 por vez, sem repetir nem pular. Conta apagada aparece como "Conta excluída". Sem pedidos, a página diz isso. Ninguém mais a acessa, nem administradores.
- **CA-92** (RF-AP) Dado o anunciante, então "Meus anúncios" e "Este anúncio é seu" mostram a quantidade de pedidos e levam à página. Se a contagem falhar, o resto da tela continua funcionando, sem ela.
- **CA-93** (RF-AR) Dado um contato liberado, então o alerta de golpe aparece junto dele; dado "Quem pediu o contato", então o alerta ao anunciante aparece junto da lista; os dois conforme o tipo do anúncio. Nenhuma tela diz mais que o pedido "ainda não está disponível". A versão nova dos termos pede outro aceite.

A numeração continua a da `gerir-anuncio` (CA-84, RF-AL), porque o gate de rastreabilidade busca o ID no nome dos testes.

## 5. Dados e domínio

- **Pedido de contato:** tabela própria do módulo `contato` (nível 4), com anúncio, conta e momento. Há no máximo um por conta e anúncio, cobrado pelo banco. Não guarda nome nem número.
- **Limites:** 5 em 24 horas e 20 em 30 dias, em janelas corridas contadas de cada pedido. As quantidades são configuráveis no `.env`; as janelas são fixas. Só pedidos liberados contam. Atingidos os dois, vale a data em que ambos permitem.
- **Contato mostrado:** sempre o atual, mesmo que o anunciante o tenha trocado depois do pedido.
- **Nome de quem pediu:** o primeiro nome atual da conta, lido de `identidade`. O pedido continua existindo quando a conta é apagada, sem a ligação com ela.
- **Aceite do anunciante:** não é exigido para liberar o contato, porque os termos de 2026-12-25, os primeiros que permitem publicar, já dizem que quem tiver conta e pedir poderá vê-lo.
- **Exemplos:** os contatos passam a usar o DDD 00, que não existe, para nenhuma mensagem chegar a um desconhecido. O número continua exibível, embora a publicação o recuse.

| Tipo | Alerta a quem pede | Alerta ao anunciante |
|---|---|---|
| Perdido | combine a entrega em lugar público | desconfie de quem cobra para devolver; peça uma foto atual do pet |
| Encontrado | não pague adiantado para receber o pet | peça uma prova de que o pet é da pessoa |
| Doação | não pague adiantado para adotar | combine a entrega em lugar público |

Os textos finais saem do protótipo.

## 6. Casos de borda do backend

| Tema | Comportamento |
|---|---|
| Entrada inválida e limites | id malformado ou inexistente, cursor inválido; 5º e 6º, 20º e 21º pedidos; saída da janela (CA-86, CA-87, CA-91) |
| Autorização | sem sessão, sem aceite, anúncio próprio, página de outra conta, administrador, outra origem (CA-86, CA-91) |
| Concorrência e idempotência | toque duplo; pedidos simultâneos no limite; pedido junto com encerramento: se este vier primeiro, o pedido é recusado (CA-87, CA-89) |
| Dependência externa | nenhuma na API; banco ou auditoria em falha (CA-89) |
| Lista vazia e paginação | sem pedidos; mais de 20; pedidos no mesmo instante (CA-91) |
| Datas e fusos | data do pedido perto da meia-noite de Brasília (CA-91) |
| Duplicidade | rever não cria pedido nem registro (CA-88) |

## 7. Requisitos não funcionais

- **Desempenho:** pedir o contato e abrir "Quem pediu o contato" em até 300 ms (p95) com 10 mil anúncios no banco.
- **Privacidade:** contato e nomes fora de logs e auditoria; contato só na resposta ao pedido ou à revisão, sem cache.
- **Acessibilidade e idioma:** WCAG 2.2 AA; contato liberado, recusa, falha e cópia anunciados a leitores de tela; ações com pelo menos 44 px; somente pt-BR.

## 8. Fluxos E2E

1. Pedir o contato, ver os botões e o alerta, voltar e rever (CA-85, CA-88, CA-93).
2. Atingir o limite e ler quando poderá pedir de novo (CA-87).
3. O anunciante ver a quantidade e abrir "Quem pediu o contato" (CA-91, CA-92).

## 9. Contexto de design

Público, tom, referências e tema estão no [PRODUCT.md](../../../PRODUCT.md) e no [DESIGN.md](../../../DESIGN.md); nada muda na identidade.

- **Bloco do contato:** fica logo depois da descrição, antes dos dados do pet. O contato aparece no lugar do botão, sem tela de confirmação nem janela. "Abrir no WhatsApp" é a ação principal.
- **"Quem pediu o contato":** página própria por anúncio, com o alerta junto da lista.
- **Estados a desenhar:** visitante; antes de pedir; pedindo; liberado para cada tipo; número copiado; já liberado antes; limite atingido; falha; anúncio que saiu do ar; página de pedidos cheia, com "Ver mais", vazia, com conta excluída e em falha; "Meus anúncios" e "Este anúncio é seu" com zero, um e vários pedidos e sem a contagem.

## 10. Decisões

No [registro leve](../../adr/README.md#registro-leve), feature `contato-auditoria` (6 linhas). Nenhuma atendeu aos três critérios de ADR completo. ADRs aplicáveis: [0004](../../adr/0004-excluir-conta-com-retencao-restrita.md) e [0005](../../adr/0005-integrar-modulos-por-chamada-direta-e-fila-com-reconciliacao.md).

## 11. Pendências e adiamentos

| Item | Resolver em |
|---|---|
| Apagar pedidos e contatos 90 dias após encerrar ou expirar, e informar o prazo nos termos | `conta-e-privacidade` |
| Avisar o anunciante a cada pedido | `avisos-push` |
| Denunciar quem pediu o contato | `denuncias` |
| Risco aceito: telefone em texto público contorna o limite e a auditoria; o formulário e os termos já pedem para não escrevê-lo | reavaliar em `denuncias` |
| Lista "Contatos que pedi" | depois do MVP |
| `anuncios` ainda não tem `index.ts`: o `contato` precisa de uma interface pública para ler o estado, o dono e o contato | tickets |
| Nomes dos endpoints, dos campos e das variáveis de ambiente | tickets |
