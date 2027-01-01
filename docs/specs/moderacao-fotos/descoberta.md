# Moderação de fotos: descoberta

Concluída em 2026-12-31. Complementa a [descoberta do produto](../../produto/descoberta.md) e as de [publicar-pet](../publicar-pet/descoberta.md) e [gerir-anuncio](../gerir-anuncio/descoberta.md), cujas decisões continuam valendo, menos a de o anúncio nascer Ativo. Os termos seguem o [GLOSSARY.md](../../../GLOSSARY.md).

## 1. Problema e sucesso

Hoje toda foto enviada aparece na hora, sem que ninguém a confira. Com o cadastro aberto, bastaria uma conta para expor conteúdo sexual a quem procura um pet. Conferir tudo à mão atrasaria o anúncio de quem acabou de perder o seu.

**Métrica de sucesso:** com a OpenAI respondendo, o anúncio com fotos comuns entra no ar em até 1 minuto, sem ação de ninguém.

## 2. Escopo

- **Dentro:** verificação automática das fotos; foto coberta; novas tentativas e reconciliação; fila do administrador, com liberar e suspender; tela de espera depois de publicar; Redis, BullMQ e worker; simulador da OpenAI; auditoria das decisões; versão nova dos termos.
- **Fora:** denúncia, suspensão de conta e volta de um Suspenso ao ar (`denuncias`); aviso ao anunciante ou ao administrador (`avisos-push`); verificação de textos; ajuste da sensibilidade; bucket privado para fotos retidas.

## 3. Requisitos funcionais

| ID | Requisito | Produto |
|---|---|---|
| RF-AS | Toda foto nova é verificada antes de o anúncio aparecer ao público | RF-18 |
| RF-AT | A foto com violência aparece coberta, e quem quiser a revela | RF-18 |
| RF-AU | Falha ou demora na verificação não perde o anúncio: o sistema tenta de novo sozinho | RF-19 |
| RF-AV | O administrador vê os anúncios que precisam dele e os libera ou suspende | RF-19, RF-21 (só o anúncio) |
| RF-AW | O anunciante sabe que o anúncio está em análise e quando entrou no ar | RF-19 |
| RF-AX | As decisões do administrador são auditadas, e os termos informam o envio das fotos à OpenAI | RF-25, RF-06 |

## 4. Critérios de aceite

- **CA-94** (RF-AS) Dado um anúncio recém-publicado, então ele está Em análise e fora da lista, da busca, do detalhe público e do pedido de contato. Quando todas as fotos passam, com ou sem cobertura, então fica Ativo, com a data de publicação original.
- **CA-95** (RF-AS) Dado um anúncio Ativo, quando a edição traz foto nova, então ele volta a Em análise, e só as fotos novas são verificadas. Mudar texto ou local, reordenar ou remover fotos não o tira do ar.
- **CA-96** (RF-AS) Dada uma foto que a OpenAI marca como sexual ou autolesão, então ela fica retida, e o anúncio continua Em análise até a decisão do administrador ou até o anunciante remover ou trocar a foto. Editar só o texto não o libera.
- **CA-97** (RF-AT) Dada uma foto marcada como violência, explícita ou não, e sem marca que a retenha, então ela aparece coberta na lista e no detalhe. No detalhe, tocar a revela; na lista, tocar abre o anúncio.
- **CA-98** (RF-AT) Dado um anúncio com a foto principal coberta, quando o link é compartilhado, então a prévia leva a primeira foto sem cobertura ou, se não houver, só o título.
- **CA-99** (RF-AU) Dada uma falha, demora ou resposta inválida da OpenAI, então há 5 tentativas em poucos minutos. Esgotadas, ou perdida a tarefa, a rotina de reconciliação, a cada 5 minutos, a recria até haver resultado ou decisão. Com o Redis fora do ar, publicar, editar e consultar funcionam, e o anúncio é verificado quando ele volta.
- **CA-100** (RF-AU) Dada uma tarefa repetida, ou um resultado que chega depois de a foto sair, de o anúncio ser encerrado ou de o administrador decidir, então nada muda. Vale o que resolver primeiro.
- **CA-101** (RF-AV) Dado o administrador, quando abre a fila, então vê os anúncios com foto retida na hora e os que estão sem resultado há 10 minutos, como "Verificação atrasada", do que espera há mais tempo para o mais recente, 20 por vez. O menu mostra a quantidade. Sem pendências, a página diz isso.
- **CA-102** (RF-AV) Dado um anúncio da fila, quando o administrador o libera, então ele fica Ativo, e cada foto fica coberta ou não conforme a marcação, que já vem com o resultado automático, se houver. Essas fotos contam como verificadas.
- **CA-103** (RF-AV) Dado um anúncio da fila, quando o administrador confirma a suspensão, então ele fica Suspenso e não pode ser editado, encerrado nem liberado. A vaga do limite não volta.
- **CA-104** (RF-AV) Dado quem não é administrador, com ou sem sessão, então não vê o item no menu, e a página e a API da fila respondem como inexistentes. O administrador sem o aceite atual é levado aos termos.
- **CA-105** (RF-AV) Dadas duas decisões simultâneas, ou uma decisão sobre anúncio que saiu de Em análise ou teve as fotos trocadas desde que a tela abriu, então só a primeira vale, e a outra é recusada com o motivo.
- **CA-106** (RF-AW) Dado quem acabou de publicar, então vê "Estamos conferindo as fotos". A tela consulta sozinha por até 1 minuto e abre o anúncio quando ele entra no ar. Depois disso, ou se a consulta falhar, diz que a pessoa pode sair e acompanhar em "Meus anúncios".
- **CA-107** (RF-AW) Dado um anúncio com foto retida, atrasada ou em verificação, então o anunciante lê o mesmo texto, e nenhuma resposta a ele revela a retenção, a foto ou a categoria.
- **CA-108** (RF-AX) Dada uma liberação ou suspensão, então há um registro de auditoria com a conta do administrador e o anúncio, na mesma transação. Se a auditoria falhar, nada muda. O resultado automático não gera registro.
- **CA-109** (RF-AX) Dada a versão nova dos termos, então ela diz que as fotos vão à OpenAI para verificação e pede outro aceite. Os anúncios que já existem e os exemplos contam como verificados, sem ir à OpenAI.

A numeração continua a da `contato-auditoria` (CA-93, RF-AR), porque o gate de rastreabilidade busca o ID no nome dos testes.

## 5. Dados e domínio

- **Verificação da foto:** cada foto guarda o próprio resultado: pendente, aprovada, coberta ou retida. Liberar troca pendente e retida por aprovada ou coberta.
- **Estado do anúncio:** Em análise enquanto houver foto pendente ou retida; Ativo quando não houver. Encerrado, Expirado e Suspenso não mudam por causa de um resultado.
- **Critério:** o sim ou não que a OpenAI dá por categoria (`omni-moderation-latest`), sem nota própria. Se uma foto cair nos dois casos, reter vence cobrir.
- **Espera:** os 10 minutos contam de quando o anúncio entrou em Em análise, na publicação ou na edição.
- **Limite conhecido:** a categoria de conteúdo sexual com menores só analisa texto. Uma foto assim dependeria da categoria sexual geral.
- **Tarefa na fila:** leva só identificadores. O worker lê a foto do armazenamento e envia o arquivo, sem nenhum dado do anúncio ou da conta.

## 6. Casos de borda do backend

| Tema | Comportamento |
|---|---|
| Entrada inválida e limites | id malformado ou inexistente, cursor inválido; 1 e 5 fotos; 9 e 10 minutos de espera (CA-101, CA-104) |
| Autorização | sem sessão, usuário comum, sem aceite, outra origem; administrador pode decidir sobre o próprio anúncio (CA-104) |
| Concorrência e idempotência | tarefa repetida; resultado junto com edição, encerramento ou decisão; duas decisões (CA-100, CA-105) |
| Dependência externa | OpenAI com erro, lenta, limitando o uso ou com resposta inválida; Redis ou armazenamento fora do ar; worker parado (CA-99) |
| Lista vazia e paginação | fila vazia; mais de 20; anúncios que entram ou saem entre páginas (CA-101) |
| Datas e fusos | a espera é medida em instantes, sem depender de fuso (CA-101) |
| Duplicidade | reconciliação não cria segunda tarefa para a mesma foto (CA-99) |

## 7. Requisitos não funcionais

- **Desempenho:** publicar não espera a OpenAI; a fila do administrador e a lista pública em até 300 ms (p95) com 10 mil anúncios.
- **Privacidade:** chave da OpenAI, endereço da foto retida e dados do anúncio fora dos logs e das tarefas. Segundo a documentação da OpenAI, consultada em 2026-12-31, o endpoint de moderação não guarda o conteúdo nem o usa para treino.
- **Operação:** Redis com `noeviction` e AOF (ADR-0005); encerrar o worker espera a tarefa atual; a saúde do worker é verificável no Compose.
- **Acessibilidade e idioma:** WCAG 2.2 AA; mudança de estado na tela de espera, foto revelada e decisão tomada anunciadas a leitores de tela; ações com pelo menos 44 px; somente pt-BR.

## 8. Fluxos E2E

1. Publicar, ver a tela de espera e cair no anúncio no ar (CA-94, CA-106).
2. Publicar com foto retida, e o administrador a encontrar na fila e liberar (CA-96, CA-101, CA-102).
3. Ver uma foto coberta na lista e revelá-la no detalhe (CA-97).
4. O administrador suspender, e o anunciante ver o estado em "Meus anúncios" (CA-103).

## 9. Contexto de design

Público, tom, referências e tema estão no [PRODUCT.md](../../../PRODUCT.md) e no [DESIGN.md](../../../DESIGN.md); nada muda na identidade.

- **Foto coberta:** a cobertura diz por que existe e como revelar, sem emoji nem imagem borrada que ainda choque.
- **Fila do administrador:** uma tarefa por vez, com fotos, dados do anúncio, motivo e tempo de espera. Suspender pede confirmação e diz que ainda não há volta. Não pede motivo.
- **Estados a desenhar:** espera em andamento, pronta, demorada e em falha; foto coberta na lista, no detalhe e revelada; fila cheia, com "Ver mais", vazia e em falha; item retido e atrasado; confirmação da suspensão; decisão recusada; "Meus anúncios" e edição de um anúncio Em análise; menu do administrador com zero, uma e várias pendências.
- **Decidido no protótipo (2027-01-01):** o anunciante vê as próprias fotos abertas, com o aviso de que os outros as veem cobertas; para o administrador, a foto retida e a que ainda não tem resultado vêm cobertas, e liberar sem vê-las é permitido, com aviso.

## 10. Decisões

No [registro leve](../../adr/README.md#registro-leve), feature `moderacao-fotos` (7 linhas). Nenhuma atendeu aos três critérios de ADR completo. ADR aplicável: [0005](../../adr/0005-integrar-modulos-por-chamada-direta-e-fila-com-reconciliacao.md).

## 11. Pendências e adiamentos

| Item | Resolver em |
|---|---|
| Risco aceito: quem enviou uma foto retida conhece o endereço público dela e pode espalhá-lo | `deploy-producao`, antes de abrir o cadastro |
| Chave real da OpenAI e conferência com fotos reais, inclusive de pet ferido | `deploy-producao` |
| Memória do servidor com Redis e mais um processo | `deploy-producao` |
| Devolver ao ar um anúncio Suspenso e suspender a conta | `denuncias` |
| Avisar o anunciante quando o anúncio entra no ar | `avisos-push` |
| Como o simulador reconhece cada caso, já que o servidor recria os arquivos | tickets |
| Testes que contam com o anúncio Ativo logo após publicar | plano de testes |
| Nomes de endpoints, campos e variáveis de ambiente | tickets |
