# Gerir anúncio: descoberta

Concluída em 2026-12-30. Complementa a [descoberta do produto](../../produto/descoberta.md) e a de [publicar-pet](../publicar-pet/descoberta.md), cujas decisões continuam valendo, menos onde a seção 5 diz o contrário. Os termos seguem o [GLOSSARY.md](../../../GLOSSARY.md).

## 1. Problema e sucesso

Quem publicou não tem onde ver os seus anúncios: um que sai da lista pública, ou que está Em análise, só é alcançado por quem sabe o endereço. Também não há como dizer que o pet voltou, e o anúncio continua no ar.

**Métrica de sucesso:** encerrar pelo celular em até 3 toques a partir do anúncio. Os dados gravados permitem calcular a taxa de reencontro.

## 2. Escopo

- **Dentro:** "Meus anúncios"; encerrar com desfecho; data de encerramento; auditoria do encerramento.
- **Fora:** renovar e encerrar um Expirado (`expiracao-anuncio`); reabrir; painel da taxa de reencontro; apagar fotos e contato (`conta-e-privacidade`); explicação escrita para o desfecho Outro.
- **Depois do MVP:** o link público dizer que o anúncio foi encerrado e com que desfecho.

## 3. Requisitos funcionais

| ID | Requisito | Produto |
|---|---|---|
| RF-AJ | O anunciante vê todos os seus anúncios, com o estado e as ações de cada um | RF-13 |
| RF-AK | O anunciante encerra o próprio anúncio, informando o desfecho | RF-13 |
| RF-AL | O encerramento é auditado, com o identificador do anúncio | RF-25 |

## 4. Critérios de aceite

- **CA-75** (RF-AJ) Dado um usuário com anúncios em vários estados, quando abre "Meus anúncios", então vê só os da própria conta, em qualquer estado, do mais recente para o mais antigo, 20 por vez. "Ver mais" percorre o resto sem repetir nem pular. A resposta não traz contato nem coordenada.
- **CA-76** (RF-AJ) Dado um item da lista, então ele mostra foto principal, tipo, título, cidade, data de publicação e estado por escrito, e só as ações da tabela da seção 5. Encerrado mostra o desfecho e a data.
- **CA-77** (RF-AJ) Dado quem nunca publicou, então a página diz "Você ainda não publicou nenhum anúncio" e oferece o botão de publicar.
- **CA-78** (RF-AJ) Dado quem entrou na conta, então chega a "Meus anúncios" pela seção no topo do Perfil, pelo bloco "Este anúncio é seu" e pelo aviso de limite atingido.
- **CA-79** (RF-AK) Dado o próprio anúncio Ativo ou Em análise, quando encerra com um desfecho, então ele fica Encerrado, com o desfecho e a data. Sai da lista, da busca e do detalhe público, que responde como a qualquer anúncio indisponível, inclusive ao anunciante. A vaga do limite não volta.
- **CA-80** (RF-AK) Dado desfecho ausente, desconhecido ou incompatível com o tipo, quando encerra, então é recusado sem efeito. O banco também recusa a combinação inválida, o Encerrado sem desfecho ou data, e desfecho ou data em outro estado.
- **CA-81** (RF-AK) Dado anúncio Expirado, Suspenso ou de outra conta, quando tenta encerrar, então é recusado sem efeito, inclusive para administradores. Sem sessão, a API responde 401, e a web leva a Entrar e volta. Sem o aceite atual, responde 403, e a web leva aos termos. O mesmo acesso vale para "Meus anúncios".
- **CA-82** (RF-AK) Dado um anúncio já Encerrado, quando o pedido se repete com o mesmo desfecho, em sequência ou ao mesmo tempo, então responde sucesso, sem mudar a data nem criar outro registro. Com desfecho diferente, é recusado, e a tela mostra o que está gravado. Edição e encerramento simultâneos não se misturam: se o encerramento vier primeiro, a edição é recusada.
- **CA-83** (RF-AK, RF-AL) Dado um encerramento, então há um registro de auditoria com o identificador do anúncio, sem o desfecho, gravado na mesma transação. Em falha do banco ou da auditoria, nada muda, a escolha continua na tela e o botão passa a "Tentar de novo".
- **CA-84** (RF-AK) Dado a tela de encerrar, então ela pergunta "O que aconteceu?", mostra só os desfechos do tipo, nenhum marcado, e a consequência acima do botão. Sem escolha, aponta o erro. Depois de encerrar, "Meus anúncios" abre com a confirmação no alto e o item como Encerrado. O item fica na posição dele na lista (CA-75): além dos 20 primeiros, é alcançado por "Ver mais".

A numeração continua a da `busca-por-raio` (CA-74, RF-AI), porque o gate de rastreabilidade busca o ID no nome dos testes.

## 5. Dados e domínio

| Tipo | Desfechos aceitos |
|---|---|
| Perdido | Reencontrado, Outro |
| Encontrado | Reencontrado, Adotado, Outro |
| Doação | Adotado, Outro |

| Estado | Abre a página pública | Editar e Encerrar | Texto de apoio |
|---|---|---|---|
| Ativo | sim | sim | nenhum |
| Em análise | não | sim | ainda não aparece para ninguém |
| Encerrado | não | não | desfecho e data |
| Expirado | não | não | saiu do ar pelo prazo |
| Suspenso | não | não | retirado do ar pela administração |

- **Muda o ciclo de vida do produto:** Em análise também sai para Encerrado.
- **Encerrado é definitivo:** não reabre, e o desfecho não é corrigido.
- **Desfecho e data de encerramento:** colunas novas em `anuncio`, em migration nova. A data é o momento do servidor, mostrada no fuso de Brasília.
- **Ninhada:** é encerrada quando o último filhote for adotado.
- **Encerrados que já existem:** só os dados de exemplo. O Bento (Perdido) passa a Reencontrado; a migration precisa preencher as linhas antigas antes de criar as restrições.
- **Fotos e contato:** nada é apagado ao encerrar. Quem tem o endereço direto de uma foto ainda a abre.

## 6. Casos de borda do backend

| Tema | Comportamento |
|---|---|
| Entrada inválida e limites | desfecho inválido, id malformado ou inexistente, cursor inválido (CA-75, CA-80) |
| Autorização | sem sessão, sem aceite, anúncio alheio, administrador, outra origem (CA-81) |
| Concorrência e idempotência | encerramentos simultâneos, repetição, encerramento junto com edição (CA-82) |
| Dependência externa | nenhuma; banco fora do ar (CA-83) |
| Lista vazia e paginação | conta sem anúncios; mais de 20; publicações no mesmo instante (CA-75, CA-77) |
| Datas e fusos | encerramento perto da meia-noite de Brasília (CA-76) |
| Duplicidade | a repetição não gera outro registro de auditoria (CA-82) |

## 7. Requisitos não funcionais

- **Desempenho:** "Meus anúncios" em até 300 ms (p95) com 10 mil anúncios no banco.
- **Privacidade:** contato fora da resposta da lista; desfecho fora da auditoria e dos logs.
- **Acessibilidade e idioma:** WCAG 2.2 AA; confirmação e falha anunciadas a leitores de tela; estado sempre em texto; ações com pelo menos 44 px; somente pt-BR.

## 8. Fluxos E2E

1. Encerrar pelo próprio anúncio, ver a confirmação e o anúncio fora da lista pública (CA-79, CA-84).
2. Achar um Em análise em "Meus anúncios" e abrir a edição (CA-76, CA-78).
3. Falhar ao encerrar, tentar de novo e concluir (CA-83).

## 9. Contexto de design

Público, tom, referências e tema estão no [PRODUCT.md](../../../PRODUCT.md) e no [DESIGN.md](../../../DESIGN.md); nada muda na identidade.

- **"Meus anúncios" (`/meus-anuncios`):** uma lista só. O estado não ganha cor nova, porque as cores indicam o tipo.
- **Encerrar (`/anuncios/<id>/encerrar`):** página própria, sem janela de confirmação. São 3 toques: "Encerrar", o desfecho e "Encerrar anúncio".
- **Consequência:** o anúncio sai do ar, não dá para desfazer e a vaga do limite não volta.
- **Tom da confirmação:** sóbrio, sem comemoração, porque Outro pode ser uma notícia ruim.
- **Estados a desenhar:** lista com os cinco estados, vazia, com "Ver mais" e em falha; encerrar para cada tipo, sem escolha, gravando, em falha, já encerrado, fora do ar e de outra conta; confirmação; entradas pelo Perfil, pelo bloco do anunciante e pelo limite.

## 10. Decisões

No [registro leve](../../adr/README.md#registro-leve), feature `gerir-anuncio` (4 linhas): desfecho e data em colunas; encerramento definitivo; link público sem dizer que foi encerrado; aceite atual exigido para encerrar. Nenhuma atendeu aos três critérios de ADR completo. ADRs aplicáveis: [0002](../../adr/0002-gravar-somente-localizacao-aproximada.md) e [0004](../../adr/0004-excluir-conta-com-retencao-restrita.md).

## 11. Pendências e adiamentos

| Item | Resolver em |
|---|---|
| Permitir encerrar sem o aceite atual: quem recusa termos novos não consegue tirar o próprio anúncio do ar | `conta-e-privacidade`, antes de abrir o cadastro |
| Apagar fotos e contato 90 dias depois, pela data de encerramento | `conta-e-privacidade` |
| Encerrar um Expirado | `expiracao-anuncio` |
| Rever um contato já liberado de um anúncio Encerrado | `contato-auditoria` |
| Encerrar um anúncio denunciado antes da decisão do administrador | `denuncias` |
| Link público dizer que o anúncio foi encerrado, o que muda o CA-08 | depois do MVP |
| Nomes dos endpoints e dos campos | tickets |
