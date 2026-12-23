# ADR-0002: Gravar somente a localização aproximada do anúncio

| Campo | Valor |
|---|---|
| Status | **Aceito** |
| Data | 2026-12-23 |
| Feature | Concepção do produto ([`docs/produto/descoberta.md`](../produto/descoberta.md)) |
| Etapa em que surgiu | 01 Descoberta |
| Decisores | Alisson |
| Reversibilidade | **Baixa**: o ponto exato dos anúncios já publicados não pode ser recuperado |

## Contexto e problema

A listagem é pública e filtra por raio. Muitas pessoas publicam de casa, então o ponto do anúncio pode ser o endereço de alguém. Esconder a coordenada na tela não resolve: quem repete a busca mudando a origem e o raio descobre o ponto exato por triangulação. É preciso decidir qual precisão o sistema grava e qual ele mostra.

## Forças em jogo

- **F1:** não expor a casa de quem publica.
- **F2:** o filtro por raio e os alertas precisam ser úteis.
- **F3:** a LGPD pede só os dados necessários à finalidade.
- **F4:** quem procura um pet precisa de uma pista do lugar.

## Opções consideradas

### Opção A: gravar o ponto exato e mostrar o aproximado

- **Prós:** permite mudar a precisão no futuro.
- **Contras:** um vazamento ou uma consulta que use a coluna errada expõe o endereço.
- **Custo e complexidade:** duas coordenadas e disciplina constante em toda consulta.
- **Venceria se:** o ponto exato tivesse um uso real, como mostrá-lo ao interessado.

### Opção B: arredondar para cerca de 1 km antes de gravar

O servidor encaixa o ponto em uma grade fixa e descarta o original. Busca, distância e alertas usam só o ponto da grade.

- **Prós:** o que não existe não vaza; a triangulação chega no máximo à célula da grade.
- **Contras:** perda definitiva de precisão; distâncias com erro de até cerca de 1 km.
- **Custo e complexidade:** baixo.
- **Venceria se:** bastar a precisão de bairro.

### Opção C: mostrar o ponto exato

- **Prós:** máxima utilidade na busca; é a opção mais simples.
- **Contras:** publica o endereço de pessoas.
- **Custo e complexidade:** mínimo no código, alto em risco.
- **Venceria se:** os anúncios fossem de locais públicos, como abrigos.

### Comparação

| Força | A: exato guardado | B: aproximado | C: exato público |
|---|---|---|---|
| F1 proteção | ⚠️ | ✅ | ❌ |
| F2 raio útil | ✅ | ✅ | ✅ |
| F3 minimização | ❌ | ✅ | ❌ |
| F4 pista do lugar | ⚠️ | ⚠️ | ✅ |

## Decisão

Opção B. Nenhum requisito do MVP usa o ponto exato, então guardá-lo seria só risco (F1 e F3). A pista do lugar (F4) vem do bairro e de um ponto de referência opcional, escrito pelo anunciante.

## Tradeoffs aceitos

- Não haverá mapa com o local exato, nem para o interessado.
- A distância exibida é sempre aproximada, e raios muito pequenos não fazem sentido.

## Consequências

- **Positivas:** o banco, os logs de consulta e os backups não contêm o endereço exato.
- **Negativas e riscos:** o anunciante pode escrever o endereço no texto livre → **mitigação:** aviso no campo e nunca pedir o número da casa.
- **O que muda no código ou no processo:** o arredondamento ocorre na entrada do módulo de localização; a coordenada recebida não pode ir para logs; o raio mínimo é maior que a célula da grade.

## Gatilhos de revisão

- Anunciantes pedirem, com frequência, para mostrar o local exato em Perdido ou Encontrado.
- Surgirem anúncios de instituições com endereço público.

## Como validar

Teste de integração: publicar com uma coordenada conhecida e verificar que nem a tabela, nem a resposta da API, nem os logs contêm o valor original.

## Para aprender

- **Conceito-chave:** minimização de dados e privacidade desde a concepção (privacy by design).
- **Padrão ou princípio relacionado:** grade fixa em vez de ruído aleatório, porque a média de vários ruídos revela o ponto.
- **Pergunta de entrevista que esta decisão responde:** "Como oferecer busca por proximidade sem expor a localização das pessoas?"
- **Leitura:** [LGPD, art. 6º, III (princípio da necessidade)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm).

## Referências

- [ADR-0001](0001-geocodificar-cep-com-tabela-propria-do-ibge.md)
