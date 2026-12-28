# ADR-0001: Geocodificar CEP com tabela própria derivada do CNEFE 2022 (IBGE)

| Campo | Valor |
|---|---|
| Status | **Aceito** |
| Data | 2026-12-23 |
| Feature | Concepção do produto ([`docs/produto/descoberta.md`](../produto/descoberta.md)) |
| Etapa em que surgiu | 01 Descoberta |
| Decisores | Alisson |
| Reversibilidade | Média: a troca do provedor de coordenadas fica atrás de uma interface, mas os anúncios já gravados mantêm o ponto da fonte antiga |

## Contexto e problema

O filtro por raio e os alertas precisam de uma coordenada por anúncio. Quem publica usa a localização do aparelho ou digita um endereço com ajuda do ViaCEP. O ViaCEP devolve logradouro, bairro, cidade e código IBGE, mas não devolve latitude nem longitude. É preciso transformar CEP em coordenada, inclusive quando o ViaCEP estiver fora do ar, porque o cadastro manual tem de continuar funcionando.

## Forças em jogo

- **F1:** publicar não pode depender da disponibilidade de terceiros.
- **F2:** custo dentro do teto de R$ 50 por mês.
- **F3:** a precisão necessária é de bairro, já que o ponto é arredondado para cerca de 1 km ([ADR-0002](0002-gravar-somente-localizacao-aproximada.md)).
- **F4:** operação simples para um desenvolvedor solo.

## Opções consideradas

### Opção A: tabela própria CEP → coordenada, a partir do CNEFE 2022

Um processo de importação lê os endereços com coordenadas do Censo 2022, calcula um ponto por CEP e grava em uma tabela do PostgreSQL. CEP ausente usa o centro do município.

- **Prós:** sem limite de uso nem queda externa; o CEP não sai do sistema; resposta imediata.
- **Contras:** importação inicial trabalhosa; não cobre CEPs criados depois de 2022; precisão variável na origem.
- **Custo e complexidade:** maior no começo, quase zero depois.
- **Venceria se:** o domínio for só Brasil e bastar precisão de bairro.

### Opção B: API de CEP com coordenada (AwesomeAPI, BrasilAPI)

- **Prós:** integração rápida; dados mantidos por terceiros.
- **Contras:** a BrasilAPI pode devolver coordenada vazia; não há garantia de disponibilidade; mais uma dependência no fluxo de publicar.
- **Custo e complexidade:** baixo no começo, com tratamento de falhas permanente.
- **Venceria se:** a prioridade fosse validar a ideia em poucos dias.

### Opção C: geocodificador por endereço (Nominatim público ou serviço pago)

- **Prós:** precisão de rua ou de número.
- **Contras:** o Nominatim público limita a 1 requisição por segundo e proíbe autocomplete; os serviços pagos têm custo; o endereço vai para terceiros.
- **Custo e complexidade:** médio.
- **Venceria se:** fosse necessário localizar o número da casa.

### Comparação

| Força | A: tabela própria | B: API de CEP | C: geocodificador |
|---|---|---|---|
| F1 independência | ✅ | ❌ | ❌ |
| F2 custo | ✅ | ✅ | ⚠️ |
| F3 precisão de bairro | ✅ | ⚠️ | ✅ |
| F4 simplicidade | ⚠️ importação | ✅ | ⚠️ |

## Decisão

Opção A, com o centro do município como reserva. O motivo decisivo é F1: com a tabela local, uma queda do ViaCEP tira só o preenchimento automático, e o anúncio continua com coordenada.

## Tradeoffs aceitos

- Trocamos uma integração de uma hora por uma importação de dados que precisa ser escrita e testada.
- CEPs posteriores a 2022 caem no centro do município, com erro de vários quilômetros em cidades grandes.

## Consequências

- **Positivas:** publicar, filtrar e alertar não dependem de geocodificador externo.
- **Negativas e riscos:** o formato e a precisão dos arquivos ainda não foram conferidos → **mitigação:** verificar o dicionário de dados e uma UF antes de escrever a importação.
- **O que muda no código ou no processo:** o módulo de localização é o único que conhece a tabela; o anúncio registra a origem do ponto (aparelho, CEP ou município).

> **Nota de 2026-12-25 (`publicar-pet`):** a origem do ponto ainda não é registrada, porque por enquanto só existe a do aparelho. O registro entra com `endereco-por-cep`.

> **Nota de 2026-12-26 (`endereco-por-cep`):** formato conferido no FTP do IBGE: os CSVs por UF de `Arquivos_CNEFE/` têm CEP, coordenada, `NV_GEO_COORD` e código da cidade, sem bairro. O ponto do CEP é a mediana dos níveis 1 a 4, e a tabela é gerada uma vez e versionada (registro leve). Origem do ponto gravada como `aparelho`, `cep` ou `cidade`.

## Gatilhos de revisão

- Mais de 5% dos anúncios com endereço manual usando o centro do município.
- Necessidade de precisão de rua ou de atender outros países.

## Como validar

Comparar uma amostra de CEPs de cidades grandes e pequenas com o mapa e aceitar erro mediano menor que 1 km. Testar a publicação com o ViaCEP indisponível.

## Para aprender

- **Conceito-chave:** dado de referência local × serviço externo no caminho crítico.
- **Padrão ou princípio relacionado:** degradação graciosa; Ports and Adapters.
- **Pergunta de entrevista que esta decisão responde:** "Como você reduz a dependência de APIs de terceiros em um fluxo essencial?"
- **Leitura:** [política de uso do Nominatim](https://operations.osmfoundation.org/policies/nominatim/), que mostra os limites de um serviço público gratuito.

## Referências

- [ViaCEP](https://viacep.com.br/)
- [Arquivos do CNEFE 2022 (IBGE)](https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/Censo_Demografico_2022/)
- [Cliente da BrasilAPI, com exemplo de coordenada vazia](https://hexdocs.pm/brasilapi/Brasilapi.Cep.Address.html)
