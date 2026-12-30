# Busca por raio: descoberta

Concluída em 2026-12-29. Complementa a [descoberta do produto](../../produto/descoberta.md) e as da [listagem](../listagem-publica/descoberta.md) e do [endereço por CEP](../endereco-por-cep/descoberta.md), cujas decisões continuam valendo. Os termos seguem o [GLOSSARY.md](../../../GLOSSARY.md).

## 1. Problema e sucesso

A lista mostra os anúncios do Brasil todo. Quem perdeu, encontrou ou quer adotar um pet precisa ver o que está perto, sem criar conta.

**Métrica de sucesso:** da página inicial à lista filtrada em até 3 toques pelo aparelho, contando a permissão, e p95 de até 300 ms com 10 mil anúncios.

## 2. Escopo

- **Dentro:** filtro por raio na lista, a partir do aparelho ou de um CEP; distância aproximada na lista e no detalhe; consulta de CEP para visitantes; índice espacial; cenário de raio no teste de carga.
- **Fora:** mapa; cidade como ponto de partida; salvar a busca na conta; alertas (`alertas-por-raio`); cidade sugerida por distância em graus ([BUG-09 da `endereco-por-cep`](../endereco-por-cep/bugs.md)).
- **Depois do MVP:** ordenar por distância.

## 3. Requisitos funcionais

| ID | Requisito | Produto |
|---|---|---|
| RF-AF | O visitante filtra a lista por raio de 2, 5, 10, 25 ou 50 km (padrão 10) a partir do aparelho | RF-02 |
| RF-AG | O visitante informa um CEP como ponto de partida, sem conta | RF-02 |
| RF-AH | Com ponto de partida, a lista e o detalhe mostram a distância aproximada | RF-11 |
| RF-AI | O visitante troca o raio, combina com o tipo, amplia uma busca vazia e limpa o ponto de partida | RF-02 |

## 4. Critérios de aceite

- **CA-64** (RF-AF) Dado anúncios dentro e fora de cada um dos cinco raios, quando filtra, então recebe só os ativos de dentro, do mais recente para o mais antigo. Anúncio com origem `cidade` entra pelo centro da cidade.
- **CA-65** (RF-AF, RF-AI) Dado raio e tipo juntos, então os dois valem, e "Ver mais" percorre o resultado sem repetir nem pular anúncio. Trocar o raio ou o tipo volta ao começo da lista.
- **CA-66** (RF-AF) Dado raio fora dos cinco valores, raio sem ponto, ponto incompleto, não numérico ou fora do Brasil, então a API responde 400. Na página, raio inválido mostra "Não entendemos este endereço".
- **CA-67** (RF-AF) Dado quem abre a página inicial, então vê o Brasil todo, sem pedido de permissão. Ao tocar em "Perto de mim" e permitir, vê a lista em 10 km.
- **CA-68** (RF-AF, RF-AG) Dado permissão negada, demora, aparelho sem sinal, margem acima de 2 km ou ponto fora do Brasil, então a lista continua na tela, com uma mensagem curta e o campo de CEP aberto.
- **CA-69** (RF-AG) Dado um visitante sem conta e um CEP da tabela, então recebe a cidade, a UF e o ponto aproximado, sem chamada ao ViaCEP. CEP com formato inválido recebe 400; fora da tabela, "não encontrado", e a tela pede outro CEP ou a localização do aparelho.
- **CA-70** (RF-AF, RF-AG) Dado uma busca, então o ponto sai do navegador já arredondado, o servidor arredonda de novo, e ele fica só em cookie de sessão. A URL da página leva só o raio. O CEP não aparece em URL, cookie, banco nem log, e o ponto não aparece em log nem no banco.
- **CA-71** (RF-AH) Dado um ponto de partida, então a lista e o detalhe mostram "A menos de 2 km" abaixo de 2 km e "A cerca de N km", com N inteiro, a partir daí. Origem `cidade` mostra "Local aproximado: centro de Cidade" no lugar da distância. Sem ponto de partida, nada disso aparece, e nenhuma resposta pública traz coordenada.
- **CA-72** (RF-AI) Dado um raio sem anúncios, então a tela diz isso e oferece o próximo raio maior e "Ver o Brasil todo"; em 50 km, só o segundo. O raio nunca aumenta sozinho.
- **CA-73** (RF-AI) Dado um link com raio e nenhum ponto de partida, ou um cookie ilegível, então a página mostra o Brasil todo com o convite para informar o local. "Limpar" apaga o ponto de partida.
- **CA-74** (RF-AF) Dado o banco com volume de teste, então a consulta por raio usa o índice espacial, conferido no plano de execução.

A numeração continua a da `endereco-por-cep` (CA-63, RF-AE), porque o gate de rastreabilidade busca o ID no nome dos testes.

## 5. Dados e domínio

| Dado | Regra |
|---|---|
| Ponto de partida | latitude e longitude arredondadas (grade de 0,01°) e, se veio de CEP, a cidade e a UF; cookie de sessão do navegador; nunca no banco |
| Raio | 2, 5, 10, 25 ou 50 km; na URL da página; 10 ao ligar o filtro |
| Distância | em metros sobre a superfície (`geography`), entre dois pontos aproximados; calculada na consulta, nunca gravada |
| Índice | GiST sobre a coluna `localizacao_aproximada` convertida para `geography`, em migration nova; a coluna não muda |
| Ponto sem raio | válido: a lista não filtra, mas mostra a distância. É o estado de "Ver o Brasil todo" |

A distância permite estimar o ponto do anúncio por repetição de buscas. Isso revela só a localização aproximada, a única que existe ([ADR-0002](../../adr/0002-gravar-somente-localizacao-aproximada.md)).

## 6. Casos de borda do backend

| Tema | Comportamento |
|---|---|
| Entrada inválida e limites | raio, ponto e CEP inválidos (CA-66, CA-69); anúncio no limite do raio entra (CA-64) |
| Autorização | lista, detalhe e CEP do visitante funcionam sem sessão (CA-69); a consulta de CEP de quem publica continua exigindo conta (CA-58) |
| Concorrência | anúncio publicado ou retirado entre duas páginas não repete nem pula os demais (CA-65) |
| Dependência externa | nenhuma: o CEP do visitante não usa o ViaCEP (CA-69) |
| Lista vazia e paginação | raio sem anúncios devolve lista vazia, sem erro (CA-72); cursor com raio (CA-65) |

Idempotência, duplicidade, datas e fusos não mudam: a feature só lê.

## 7. Requisitos não funcionais

- **Desempenho:** lista por raio com p95 de até 300 ms com 10 mil anúncios, medido em `scripts/carga`, nos raios de 2 e 50 km.
- **Privacidade:** o Next envia o ponto aproximado à API por parâmetros do `GET`; os logs do web e da API já descartam os parâmetros. O CEP vai só no corpo.
- **Acessibilidade e idioma:** WCAG 2.2 AA; resultado da busca e falhas anunciados a leitores de tela; campo de CEP com teclado numérico; somente pt-BR.

## 8. Fluxos E2E

1. "Perto de mim", permitir, ver a lista com as distâncias e trocar o raio (CA-65, CA-67, CA-71).
2. Permissão negada, informar o CEP e ver a lista filtrada (CA-68, CA-69).
3. Raio sem anúncios, ampliar e depois ver o Brasil todo (CA-72).

## 9. Contexto de design

Público, tom, referências e tema estão no [PRODUCT.md](../../../PRODUCT.md) e no [DESIGN.md](../../../DESIGN.md); nada muda na identidade. O protótipo cobre a tela da lista e a linha de distância no detalhe, com os componentes existentes.

- **Sem ponto de partida:** "Perto de mim" e a opção de informar um CEP, junto do filtro por tipo.
- **Obtendo a localização:** andamento visível, com a lista na tela.
- **Filtro ligado:** diz o raio e a origem ("A até 10 km de você" ou "de Recife–PE"), com os cinco raios, "Trocar" e "Limpar".
- **Falha da localização:** mensagem curta para cada caso e o campo de CEP aberto.
- **CEP inválido ou não encontrado:** mensagem no campo.
- **Raio vazio, link sem ponto de partida e raio inválido:** CA-72, CA-73 e CA-66.
- **Brasil todo com ponto de partida:** sem filtro, com as distâncias.

## 10. Decisões

No [registro leve](../../adr/README.md#registro-leve), feature `busca-por-raio` (5 linhas): ordem por data; ponto de partida em cookie de sessão; ponto nos parâmetros do `GET`; CEP do visitante sem conta nem limite; índice sobre a conversão para `geography`. Nenhuma atendeu aos três critérios de ADR completo. ADRs aplicáveis: [0001](../../adr/0001-geocodificar-cep-com-tabela-propria-do-ibge.md), [0002](../../adr/0002-gravar-somente-localizacao-aproximada.md) e [0003](../../adr/0003-usar-drizzle-com-postgis.md).

## 11. Pendências e adiamentos

| Item | Resolver em |
|---|---|
| Nome do endpoint de CEP do visitante, dos parâmetros e do cookie | tickets |
| O proxy não pode gravar os parâmetros da URL em log | `deploy-producao` |
| Consulta de CEP do visitante sem limite: reavaliar com o sistema aberto | `deploy-producao` |
| O texto dos termos não cita a distância; versão nova exige novo aceite | `conta-e-privacidade` |
| Ordenar por distância | depois do MVP |
