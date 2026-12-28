# Endereço por CEP: descoberta

Concluída em 2026-12-26. Complementa a [descoberta do produto](../../produto/descoberta.md) e a da [publicação](../publicar-pet/descoberta.md), cujas decisões continuam valendo. Os termos seguem o [GLOSSARY.md](../../../GLOSSARY.md).

## 1. Problema e sucesso

Hoje só publica quem está perto do local e dá a permissão de localização: quem responde "Não estou perto" fica bloqueado. A cidade é escolhida à parte e pode não bater com o ponto, e o anúncio não registra de onde veio o ponto, como prevê o [ADR-0001](../../adr/0001-geocodificar-cep-com-tabela-propria-do-ibge.md).

**Métrica de sucesso:** menos de 5% dos anúncios publicados com origem do ponto "cidade" (gatilho de revisão do ADR-0001), conferido por consulta. **Validação dos dados:** em uma amostra de 30 CEPs de cidades grandes e pequenas, erro mediano abaixo de 1 km em relação ao mapa.

## 2. Escopo

- **Dentro:** caminho do CEP no passo Onde e quando; caminho manual ("Não sei o CEP"); origem do ponto no anúncio; cidade sugerida a partir da localização do aparelho; script que gera a tabela de CEP do CNEFE 2022 e comando de carga; Fernando de Noronha no contorno do Brasil.
- **Fora:** CEP como ponto de partida da busca por raio (`busca-por-raio`, que reaproveita a tabela); BUG-19 da publicação.
- **Depois do MVP:** mapa para arrastar e ajustar o ponto.

## 3. Requisitos funcionais

| ID | Requisito | Produto |
|---|---|---|
| RF-Z | O anunciante publica ou edita informando o CEP do lugar, e o ponto vem da tabela local | RF-10 |
| RF-AA | Sem CEP conhecido, a cidade é escolhida à mão e o ponto é o centro da cidade | RF-10 |
| RF-AB | O ViaCEP preenche rua e bairro, e a falha dele não impede publicar | RF-10 |
| RF-AC | O anúncio registra a origem do ponto: aparelho, CEP ou cidade | ADR-0001 |
| RF-AD | Com a localização do aparelho, a cidade é sugerida pelo CEP mais próximo; trocá-la gera aviso | pendência da `publicar-pet` |
| RF-AE | A tabela de CEP é gerada do CNEFE 2022 e carregada por comando repetível | ADR-0001 |

## 4. Critérios de aceite

- **CA-54** (RF-Z) Dado um CEP da tabela, quando consulta, então recebe cidade, UF e origem `cep`, mais rua e bairro se o ViaCEP responder. Ao publicar com origem `cep`, a cidade e o ponto gravados são os da tabela, arredondados, mesmo que o envio traga outros.
- **CA-55** (RF-Z) Dado CEP com formato inválido, então recebe 400, sem chamada ao ViaCEP. CEP desconhecido da tabela e do ViaCEP recebe "não encontrado". Publicar com origem `cep` e CEP fora da tabela recebe 422, sem nada gravado.
- **CA-56** (RF-AA) Dado UF e cidade da lista, sem CEP, quando publica, então o ponto é o centro da cidade, arredondado, e a origem é `cidade`. CEP que só o ViaCEP conhece leva à cidade dele, com origem `cidade`.
- **CA-57** (RF-AB) Dado o ViaCEP fora do ar, acima de 2 s ou com resposta inválida, então a consulta devolve a cidade sem rua e bairro, e a publicação segue. A falha vai para o log só com o tipo, sem o CEP.
- **CA-58** (RF-Z) Dado quem não tem sessão, então a consulta recebe 401. Acima do limite por conta do `.env`, recebe 429, sem chamada ao ViaCEP.
- **CA-59** (RF-Z) Dado um CEP consultado ou publicado, então ele não aparece no banco, nos logs, na auditoria nem em respostas públicas.
- **CA-60** (RF-AC) Dado uma publicação, ou edição que troca o local, então a origem gravada é a do caminho usado. Edição sem trocar o local mantém a origem; os anúncios que já existiam, inclusive os exemplos, ficam com `aparelho`.
- **CA-61** (RF-AD) Dado um ponto do aparelho, então a cidade vem preenchida com a do CEP mais próximo. Trocá-la mostra um aviso e não bloqueia.
- **CA-62** (RF-Z, RF-AA; substitui no CA-43 a parte de quem está longe ou nega a permissão) Dado "Não estou perto", permissão negada ou falha da localização, então a tela oferece o CEP e o caminho manual em vez de bloquear.
- **CA-63** (RF-AE) Dado o arquivo versionado, quando a carga roda duas vezes, então a tabela fica igual, sem duplicar, e uma amostra conhecida de CEPs bate. Um CEP de Fernando de Noronha é aceito ao publicar.

A numeração continua a da `publicar-pet` (CA-53, RF-Y), porque o gate de rastreabilidade busca o ID no nome dos testes.

## 5. Dados e domínio

| Dado | Regra |
|---|---|
| Tabela de CEP | CEP (chave primária), código IBGE da cidade e ponto; cerca de 1 milhão de linhas; só o módulo `localizacao` a conhece |
| Ponto do CEP | mediana das coordenadas dos endereços do CNEFE com `NV_GEO_COORD` de 1 a 4, com 3 casas decimais; CEP sem endereço nesses níveis fica fora |
| Centro da cidade | calculado dos mesmos dados, um por cidade (cerca de 5.570) |
| Origem do ponto | coluna `origem_do_ponto` no anúncio: `aparelho`, `cep` ou `cidade`; obrigatória |
| CEP | 8 dígitos, com ou sem hífen; nunca gravado no anúncio nem em log |
| Bairro | preenchido pelo ViaCEP quando houver, editável; continua obrigatório |
| Envio | `aparelho`: ponto e cidade; `cep`: só o CEP, e o servidor tira dele a cidade e o ponto; `cidade`: UF e cidade, e o servidor usa o centro. Ponto enviado com `cep` ou `cidade` é ignorado |

## 6. Casos de borda do backend

| Tema | Comportamento |
|---|---|
| Entrada inválida e limites | CEP com letras, 7 ou 9 dígitos, vazio; origem desconhecida; `cep` sem CEP; `cidade` fora da lista (CA-55, CA-56) |
| Autorização | consulta sem sessão; limite por conta excedido (CA-58); editar anúncio alheio continua recusado (CA-48) |
| Concorrência e idempotência | consultas simultâneas não furam o limite; carga repetida não duplica (CA-58, CA-63); repetir o envio continua seguro (CA-41) |
| Dependência externa | ViaCEP fora do ar, lento, com resposta inválida ou com cidade fora da lista: a consulta segue só com a tabela (CA-57) |
| Duplicidade | CEP repetido no CNEFE vira uma linha só (CA-63) |

Listas vazias, paginação, datas e fusos não mudam.

## 7. Requisitos não funcionais

- **Configuração:** limite de consultas por conta e período no `.env` (valor inicial sugerido: 30 em 10 minutos); `VIACEP_URL` no `.env`, apontada para um ViaCEP falso nos testes.
- **Desempenho:** consulta à tabela e CEP mais próximo (índice GiST, vizinho mais próximo) com p95 abaixo de 100 ms sem o ViaCEP; o ViaCEP tem prazo de 2 s, sem nova tentativa automática.
- **Privacidade:** o CEP vai no corpo da requisição, nunca na URL, para não cair em log ([ADR-0002](../../adr/0002-gravar-somente-localizacao-aproximada.md)).
- **Acessibilidade e idioma:** WCAG 2.2 AA; campo de CEP com teclado numérico; somente pt-BR.

## 8. Fluxos E2E

1. Responder "Não estou perto", informar o CEP, conferir rua, bairro e cidade e publicar (CA-54, CA-60, CA-62).
2. "Não sei o CEP": escolher a cidade à mão, ver o aviso do centro da cidade e publicar (CA-56, CA-62).
3. Localização do aparelho com a cidade sugerida; trocá-la e ver o aviso (CA-61).

## 9. Contexto de design

Público, tom, referências e tema estão no [PRODUCT.md](../../../PRODUCT.md) e no [DESIGN.md](../../../DESIGN.md); nada muda na identidade. O protótipo cobre só o ramo novo do passo Onde e quando, com os componentes existentes (campo, comunicado, lista de cidades).

- **"Sim, estou perto":** localização do aparelho, como hoje, com a cidade já preenchida.
- **"Não estou perto"** e falhas da localização: campo "CEP do lugar", máscara 00000-000.
- **CEP encontrado:** mostra "Rua, bairro, Cidade–UF" para conferir; cidade fixa, com "Trocar o CEP"; bairro editável.
- **CEP só no ViaCEP:** aviso "O ponto do anúncio ficará no centro de Cidade".
- **CEP não encontrado:** mensagem e caminho manual.
- **"Não sei o CEP":** UF, cidade da lista e bairro, com o aviso do centro da cidade.
- **Conferir:** diz de onde veio o ponto: "perto de você", "pelo CEP" ou "no centro de Cidade".
- **Edição:** "Trocar a localização" passa pela mesma pergunta.

## 10. Decisões

No [registro leve](../../adr/README.md#registro-leve), feature `endereco-por-cep` (4 linhas): consulta pela API com o CEP no corpo; tabela versionada como `.csv.gz`; cidade sugerida pelo CEP mais próximo, com aviso; consulta só com sessão e limite por conta. Nenhuma atendeu aos três critérios de ADR completo. ADRs aplicáveis: [0001](../../adr/0001-geocodificar-cep-com-tabela-propria-do-ibge.md), [0002](../../adr/0002-gravar-somente-localizacao-aproximada.md) e [0005](../../adr/0005-integrar-modulos-por-chamada-direta-e-fila-com-reconciliacao.md).

Fatos verificados em 2026-12-26, no FTP do IBGE (`Censo_Demografico_2022/Arquivos_CNEFE/CSV/`):
- um ZIP de CSV por UF, cerca de 3,7 GB no total (RR, AP e AC com cerca de 5 MB cada); dicionário em `Dicionario_CNEFE_Censo_2022.xls`;
- colunas úteis: `CEP`, `LATITUDE`, `LONGITUDE`, `NV_GEO_COORD`, `COD_MUNICIPIO`, `NOM_SEGLOGR`, `DSC_LOCALIDADE`; não há bairro;
- `NV_GEO_COORD`: 1 original, 2 modificada, 3 estimada, 4 face de quadra, 5 localidade, 6 setor censitário;
- a pasta `Coordenadas_enderecos/` não tem CEP, e `Agregados_por_CEP/` não tem coordenadas;
- as listagens dizem só que os arquivos são públicos; não há licença específica.

## 11. Pendências e adiamentos

| Item | Resolver em |
|---|---|
| Delimitador, codificação e cabeçalho dos ZIPs, e a amostra de 30 CEPs contra o mapa | primeiro ticket da importação |
| Resposta do ViaCEP para CEP inexistente e para formato inválido | spec |
| Rodar a carga da tabela no servidor | `deploy-producao` |
| Visitantes consultarem CEP (basta a tabela, sem o ViaCEP) | `busca-por-raio` |
| CEPs posteriores a 2022 caem no centro da cidade | gatilho do ADR-0001 |
| Na zona rural ou na divisa, a cidade sugerida pode ser a vizinha | aceito: só aviso |
| BUG-19: "município" no lugar de Cidade em `municipios.ts` | fora desta feature |
