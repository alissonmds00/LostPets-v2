# Listagem pública de pets: descoberta

Concluída em 2026-12-23. Complementa a [descoberta do produto](../../produto/descoberta.md), cujas decisões continuam valendo. Os termos seguem o [GLOSSARY.md](../../../GLOSSARY.md).

## 1. Problema e sucesso

Um visitante precisa ver anúncios de pets e abrir um deles sem criar conta. É também a primeira fatia do sistema: prova web, API, banco, armazenamento de fotos e CI funcionando juntos.

**Métrica de sucesso:** `GET /anuncios` em até 300 ms (p95) com 10 mil anúncios, medida por script local de carga (cerca de 30 s, 10 conexões), sem travar a CI.

## 2. Escopo

- **Dentro:** lista, filtro por tipo, detalhe, prévia do link, faixa de demonstração, dados de exemplo, monorepo, Docker Compose, migrations, lint, typecheck, testes, health e CI.
- **Fora:** login, publicação, pedido de contato, filtro por raio e distância, notificações, instalação como PWA, expiração automática.

## 3. Requisitos funcionais

| ID | Requisito | Produto |
|---|---|---|
| RF-A | A lista mostra só anúncios Ativos, do mais recente ao mais antigo pela publicação (desempate pelo id), 20 por vez, com "Ver mais" | RF-01 |
| RF-B | O visitante filtra por tipo: todos, Perdido, Encontrado ou Doação. O filtro fica na URL (`?tipo=`) | RF-01 |
| RF-C | O detalhe fica em `/anuncios/<uuid v7>`, com todas as fotos e os dados públicos | RF-01 |
| RF-D | Contato e coordenada nunca saem em resposta pública. O detalhe explica que o contato só é mostrado a quem entra na conta e que o acesso ainda não está aberto, sem botão | RF-01 |
| RF-E | O link compartilhado exibe a foto principal e o título | RF-03 |
| RF-F | Uma faixa em todas as páginas avisa que os anúncios são exemplos, ligada por variável de ambiente | novo |
| RF-G | O sistema informa a própria saúde, trata quedas com uma saída clara e carrega os exemplos por um seed repetível | novo |

## 4. Critérios de aceite

- **CA-01** (RF-A) Dado anúncios em todos os estados, quando o visitante pede a lista, então recebe só os Ativos, da publicação mais recente à mais antiga.
- **CA-02** (RF-A) Dado 45 anúncios Ativos, alguns com a mesma data de publicação, quando percorre a lista pelo cursor, então recebe 20, 20 e 5, sem repetir nem pular, e a última resposta não traz cursor.
- **CA-03** (RF-A) Dado que um anúncio novo entrou depois da primeira parte, quando pede a seguinte, então nenhum item já visto se repete.
- **CA-04** (RF-A) Dado que não há anúncio Ativo para o filtro, quando abre a lista, então recebe 200 com lista vazia, e a tela oferece "Ver todos os anúncios" se houver filtro.
- **CA-05** (RF-B) Dado anúncios dos três tipos, quando filtra por um deles, então recebe só esse tipo, inclusive em "Ver mais" e ao recarregar a página.
- **CA-06** (RF-B) Dado tipo inexistente, cursor adulterado ou limite fora de 1 a 50, quando pede a lista, então a API responde 400 no formato de erro padrão, sem detalhe interno, e a tela mostra "Não entendemos este endereço" com "Ver todos os anúncios". Parâmetro desconhecido, como `utm_source`, é ignorado.
- **CA-07** (RF-C) Dado um anúncio Ativo, quando abre o detalhe, então vê tipo, título, fotos na ordem, descrição, espécie, bairro, cidade, UF e, quando houver, nome, sexo, porte, cor, ponto de referência e data do ocorrido.
- **CA-08** (RF-C) Dado um id de anúncio não Ativo, inexistente ou malformado, quando abre o detalhe, então a resposta é o mesmo 404, com "Este anúncio não está disponível" e um botão para a lista.
- **CA-09** (RF-D) Dado um anúncio com contato gravado, quando pede lista e detalhe, então nem o JSON nem o HTML contêm nome do contato, WhatsApp ou coordenada.
- **CA-10** (RF-D) Dado o detalhe aberto, quando o visitante procura o contato, então lê a explicação do RF-D e não encontra botão de contato.
- **CA-11** (RF-E) Dado um anúncio Ativo, quando um robô de prévia lê o HTML do detalhe, então encontra título e URL absoluta da foto principal nas marcações Open Graph.
- **CA-12** (RF-F) Dado a variável ligada, quando abre qualquer página, então a faixa aparece; com a variável desligada, ela não aparece.
- **CA-13** (RF-G) Dado o banco disponível, quando consulta o health, então recebe 200; sem o banco, recebe 503 sem detalhe interno.
- **CA-14** (RF-G) Dado a API fora do ar ou sem resposta em 5 s, quando abre lista ou detalhe, então vê "Não foi possível carregar os anúncios agora" com "Tentar de novo".
- **CA-15** (RF-G) Dado um banco já semeado, quando o seed roda de novo, então não duplica anúncios, contatos nem fotos.

## 5. Dados e domínio

**Anúncio** (módulo `anuncios`)

| Campo | Regra |
|---|---|
| id | UUID v7, gerado pelo PostgreSQL 18 |
| tipo | Perdido, Encontrado ou Doação |
| estado | Em análise, Ativo, Encerrado, Expirado ou Suspenso |
| título, descrição | obrigatórios; até 80 e 1.000 caracteres |
| espécie | obrigatória: Cachorro, Gato ou Outro |
| nome, sexo, porte, cor | opcionais; porte Pequeno, Médio ou Grande |
| data do ocorrido | só o dia; obrigatória em Perdido e Encontrado, ausente em Doação, nunca futura |
| bairro, cidade, UF | texto simples até `endereco-por-cep` |
| ponto de referência | opcional, até 120 caracteres |
| localização aproximada | ponto PostGIS, nunca exposto pela API |
| publicado em | instante em UTC; ordena a lista |

- **Foto:** 1 a 5 por anúncio, com ordem única; o banco guarda só a chave do arquivo.
- **Contato:** tabela `anuncio_contato`, 1 para 1; a consulta pública nunca a toca.
- **Anunciante:** ainda não há vínculo; entra depois de `autenticacao`.
- **Volumes:** cerca de 24 exemplos; 10 mil anúncios sintéticos no script de carga.
- **Seed:** datas relativas ao dia em que roda, telefones fictícios e fotos versionadas no repositório, sem metadados, com licença conferida e arquivo de créditos.

## 6. Casos de borda do backend

| Tema | Comportamento |
|---|---|
| Entrada inválida e limites | CA-06, CA-08 |
| Autorização | rotas públicas e só de leitura; não Ativo equivale a inexistente (CA-08) |
| Concorrência | anúncio novo entre duas partes da lista (CA-03) |
| Idempotência e duplicidade | seed repetido (CA-15); id e ordem das fotos únicos |
| Dependência externa | banco com limite de 3 s por consulta, web espera a API por 5 s (CA-13, CA-14); foto que falha vira espaço neutro com a espécie |
| Vazio e paginação | CA-02, CA-04 |
| Datas e fusos | "há N dias" e data futura calculados em America/Sao_Paulo; testar a virada do dia |

## 7. Requisitos não funcionais

- **Desempenho:** 300 ms (p95) na lista; conteúdo principal em até 2,5 s no 4G.
- **Segurança:** contato e coordenada fora de respostas e logs; erros sem detalhe interno; segredos só no `.env`.
- **Acessibilidade e idioma:** WCAG 2.2 AA; somente pt-BR.
- **Disponibilidade:** sem promessa, como no produto.

## 8. Fluxos E2E

1. Lista até o detalhe e volta, sem contato no HTML (CA-07, CA-09, CA-10).
2. Filtro por Doação e "Ver mais", sem repetir e mantendo o filtro ao recarregar (CA-02, CA-05).
3. Link de anúncio não Ativo mostra o 404 com saída (CA-08).

## 9. Contexto de design

Público, personalidade, tom, referências, anti-referências, tema claro, marca e animação estão no [PRODUCT.md](../../../PRODUCT.md) e na [seção 7 da descoberta do produto](../../produto/descoberta.md#7-contexto-de-design). Próprio desta feature:

- **Lista:** densidade média; 1 coluna em 390 px e 3 em 1440 px. Cada anúncio traz foto 4:3, tipo por extenso, título, bairro e cidade, e "há N dias" (do ocorrido; em Doação, da publicação).
- **"Ver mais":** botão que também funciona como link. Sem rolagem infinita.
- **Detalhe:** galeria deslizante com Anterior e Próxima de 44 px e "2 de 4"; sem troca automática.
- **Estados a desenhar:** lista vazia, erro de carregamento, endereço inválido, anúncio indisponível, foto que falhou.

## 10. Decisões

Todas no [registro leve](../../adr/README.md#registro-leve), feature `listagem-publica`; nenhuma atendeu aos três critérios de ADR completo. ADRs aplicáveis: [0002](../../adr/0002-gravar-somente-localizacao-aproximada.md), [0003](../../adr/0003-usar-drizzle-com-postgis.md) e [0005](../../adr/0005-integrar-modulos-por-chamada-direta-e-fila-com-reconciliacao.md).

## 11. Pendências e adiamentos

| Item | Resolver em |
|---|---|
| Cores por tipo e fonte (`DESIGN.md`) | etapa 03, protótipo |
| Licença de cada foto de exemplo | implementação do seed |
| Instalar Node 24 e pnpm 12 na máquina de desenvolvimento | antes da etapa 05 |
| Limite de requisições por IP | `deploy-producao` |
| Grade exata da localização aproximada; o seed usa pontos com 2 casas decimais | `publicar-pet` |
| Risco aceito: telefone em texto público não é barrado e contorna a auditoria | reavaliar em `contato-auditoria` |
