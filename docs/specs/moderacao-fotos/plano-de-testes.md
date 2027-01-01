# Moderação de fotos: plano de testes

Fonte: [issue 123](https://github.com/alissonmds00/LostPets-v2/issues/123) (prevalece sobre o `descoberta.md`), [descoberta.md](descoberta.md), [ADR-0005](../../adr/0005-integrar-modulos-por-chamada-direta-e-fila-com-reconciliacao.md) e a Política de testes do `CLAUDE.md`. Todos os testes desta feature estão pendentes (`skip` com `pendente: CA-xx`).

São 143 casos de integração (73 definições) e 4 fluxos E2E, cada fluxo em 390 e 1440 px. Não há unitário: as combinações da resposta da OpenAI cabem na integração (cada categoria que retém, que cobre e que é ignorada, mais os seis tipos de falha).

## Como rodar

```sh
npx -y pnpm@12.30.1 run test:integration  # precisa de Docker
npx -y pnpm@12.30.1 run test:e2e          # precisa de Docker e das portas 3000 a 3002 livres
```

Para ativar um teste: integração, apagar a linha `skip('pendente: CA-xx')`; E2E, trocar `test.skip(titulo, pendente(...), corpo)` por `test(titulo, corpo)`. **Antes do primeiro**, o harness precisa existir (ver "Harness"): até lá, as operações de worker, Redis e reconciliação lançam `pendente: o ticket do harness implementa ...`.

## CA → testes

Em `apps/api/test/integration/`: `verif` é `moderacao-verificacao.test.ts`, `falhas` é `moderacao-falhas.test.ts`, `fila` é `moderacao-fila.test.ts`, `decisao` é `moderacao-decisao.test.ts` e `termos` é `moderacao-termos-e-migracao.test.ts`. `fluxos` é `apps/web/e2e/moderacao-fluxos.spec.ts`. Nomes abreviados; `(n)` é o número de casos.

| CA | Nível | Arquivo: teste | Casos de borda | Status |
|---|---|---|---|---|
| CA-94 | integração | `verif`: 1 e 5 aprovadas (2); só algumas; fora de lista, busca, detalhe e contato; mesma chave; outras categorias. `falhas`: duas últimas ao mesmo tempo | data original; sem segunda verificação; Ativo uma vez | pendente |
| CA-94 | E2E | `fluxos` 1 | a tela de espera não é a URL do anúncio no ar | pendente |
| CA-95 | integração | `verif`: foto nova; texto, local, ordem e remoção (4); coberta que fica. `decisao`: liberada que fica | só a nova é enviada; data e posição na lista iguais | pendente |
| CA-96 | integração | `verif`: 5 marcas que retêm (5); sexual com violência; texto não libera; remover; trocar | retida não gera nova tentativa; Ativo na hora, sem o worker | pendente |
| CA-96 | E2E | `fluxos` 2 | retida até o administrador decidir | pendente |
| CA-97 | integração | `verif`: `violence`, `violence/graphic` e as duas (3); cobertura só da principal; coberta que fica; retida vence | lista e detalhe dizem a cobertura de cada foto | pendente |
| CA-97 | E2E | `fluxos` 3 | toque na lista abre; toque no detalhe revela | pendente |
| CA-98 | E2E | `fluxos` 3 | principal coberta usa a seguinte; todas cobertas, só o título | pendente |
| CA-99 | integração | `falhas`: 6 modos da OpenAI, 5 tentativas e reconciliação (6); prazo; publicar não espera; armazenamento (3); Redis fora e mudo (2); tarefa perdida; em andamento; worker morto; logs e tarefas; saúde; configuração (7) | `400`, `429`, `500`, corpo inválido e incompleto; foto sumida; duas reconciliações juntas | pendente |
| CA-100 | integração | `falhas`: tarefa repetida; resultado depois de encerrar, liberar e suspender (3); foto que saiu; duas últimas juntas; reconciliação fora de Em análise (4) | nada muda; nenhum registro de auditoria | pendente |
| CA-101 | integração | `fila`: retida, 9 e 10 minutos; retida e pendente; campos; contagem não reinicia; conta da edição; 45 em 20, 20 e 5; saídas entre partes; vazia; 400 (5); p95 com 10 mil; banco fora | mesmo instante; sem contato, coordenada nem conta | pendente |
| CA-101 | E2E | `fluxos` 2 | quantidade no menu; "Foto retida"; fila vazia | pendente |
| CA-102 | integração | `decisao`: marcação invertida; sem resultado; foto liberada que fica; 400 (5) | não reenvia; data original; sem efeito nem registro nas recusas | pendente |
| CA-102 | E2E | `fluxos` 2 | cobrir e liberar; o visitante vê coberta | pendente |
| CA-103 | integração | `decisao`: Suspenso; não edita, não encerra, não libera; vaga não volta | fora do público e da fila; reconciliação ignora | pendente |
| CA-103 | E2E | `fluxos` 4 | confirmação "sem volta"; estado em "Meus anúncios", sem ações | pendente |
| CA-104 | integração | `fila`: 404 a quem não é administrador (12); outro site (2); id (4); sem aceite (4); outro site como administrador (2); papel retirado; próprio anúncio (2) | 404 antes de validar a entrada e a origem | pendente |
| CA-104 | E2E | `fluxos` 2 | sem item no menu; página igual à inexistente | pendente |
| CA-105 | integração | `decisao`: duas decisões (4); foto trocada (2); foto faltando (2); saiu de Em análise (2); junto com encerramento e edição (4); junto com o resultado (2) | quem chega primeiro vale; um só registro | pendente |
| CA-106 | E2E | `fluxos` 1 (abre o anúncio) e 2 (passou de 1 minuto) | relógio do navegador adiantado, sem espera real | pendente |
| CA-107 | integração | `verif`: retida, atrasada e em verificação | respostas iguais em "ver o próprio" e "Meus anúncios" | pendente |
| CA-107 | E2E | `fluxos` 2 | o texto na tela não fala em retida nem em motivo | pendente |
| CA-108 | integração | `decisao`: um registro por decisão (2); automático; recusada; auditoria falhando (2); banco fora (2); confirmação perdida | mesma transação; sem e-mail no registro; `sem_confirmacao` | pendente |
| CA-109 | integração | `termos`: versão nova; 403 até aceitar; migração; seed | os cinco estados mantidos; exemplos não são enviados | pendente |

### Nível de CA-98 e CA-106

- **CA-98** é comportamento de tela: a escolha da imagem da prévia é feita no HTML do web, que a integração da API não vê. Fica no E2E (fluxo 3), lendo o HTML cru como o robô. Não há unitário: a regra é "a primeira foto sem cobertura".
- **CA-106** também é de tela. O caminho que abre o anúncio está no fluxo 1, e o de passar de 1 minuto, no fluxo 2, adiantando o relógio do navegador (`page.clock`). O ramo "a consulta do estado falha" não entra nos fluxos e vai para a verificação no navegador, porque a política pede E2E só dos fluxos críticos.

## Fluxos críticos E2E (4 de no máximo 5)

1. Publicar, ver a tela de espera e cair no anúncio no ar (CA-94, CA-106, CA-53).
2. Publicar com foto retida, ler o estado em "Meus anúncios", o administrador achar na fila e liberar (CA-96, CA-101, CA-102; também CA-104, CA-106 e CA-107).
3. Ver a foto coberta na lista e revelar no detalhe (CA-97, CA-98).
4. O administrador suspender e o anunciante ver o estado em "Meus anúncios" (CA-103).

## Casos de borda do backend por operação

Cada item tem teste de integração.

### Publicar
- [ ] 1 e 5 fotos aprovadas; só algumas com resultado (CA-94)
- [ ] Em análise fora de lista, busca, detalhe e contato; mesma chave de envio (CA-94)
- [ ] Redis fora ou sem responder; OpenAI lenta não atrasa a resposta (CA-99, RNF-35)

### Editar
- [ ] Foto nova; texto, local, ordem e remoção (CA-95)
- [ ] Coberta que fica; liberada que fica (CA-95, CA-102)
- [ ] Com retida: só texto, remover e trocar (CA-96)
- [ ] Foto nova em anúncio já Em análise não reinicia os 10 minutos (CA-101)

### Verificar (worker)
- [ ] `sexual`, `sexual/minors` e as três de `self-harm` retêm; `violence` e `violence/graphic` cobrem; sexual com violência retém; as demais são ignoradas (CA-96, CA-97, CA-94)
- [ ] `400`, `429`, `500`, conexão cortada, prazo, corpo inválido e incompleto (CA-99)
- [ ] Armazenamento fora ou mudo, arquivo sumido (CA-99)
- [ ] Worker interrompido; logs sem chave, endereço nem dado; tarefa só com identificadores (CA-99, RNF-36)
- [ ] Tarefa repetida; resultado depois de remover, encerrar ou decidir; duas últimas juntas (CA-100)

### Reconciliar
- [ ] Sem tarefa ou esgotada, recria; em andamento, não cria outra (CA-99)
- [ ] Fora de Em análise, ignora (CA-100)

### Listar e contar a fila
- [ ] Retida na hora; 9 e 10 minutos; retida e pendente juntas (CA-101)
- [ ] Mais de 20, mesmo instante, saídas entre partes, vazia (CA-101)
- [ ] Cursor inválido; `limite` 0, 51 e texto; banco fora (CA-101)

### Ver o próprio anúncio
- [ ] Retida, atrasada e em verificação iguais, também em "Meus anúncios" (CA-107)

### Liberar e suspender
- [ ] Com e sem resultado automático; marcação invertida (CA-102)
- [ ] Foto repetida, marcação inválida, lista vazia e ausente: 400 (CA-102); foto faltando: 409 (CA-105)
- [ ] Suspenso não se edita, não se encerra, não se libera; vaga não volta (CA-103)

### Quem pode decidir
- [ ] Sem sessão, usuário comum, id malformado ou inexistente: 404 (CA-104)
- [ ] Administrador sem aceite ou de outro site: 403; papel retirado: 404; próprio anúncio: aceito (CA-104)
- [ ] Duas decisões; decisão com edição, encerramento ou resultado (CA-105)

### Auditar
- [ ] Um registro por decisão; nenhum no resultado automático nem na recusa; auditoria ou banco falhando não muda nada (CA-108)

### Migrar, termos e configurar
- [ ] Anúncios antigos em qualquer estado; seed (CA-109)
- [ ] Só a versão anterior dos termos: 403 ao publicar e ao decidir (CA-109)
- [ ] Variável ausente ou inválida: API e worker não sobem e dizem qual, sem o valor (CA-99)

## Nomes provisórios

A spec os deixa para os tickets. Todos estão em `apps/api/test/suporte/nomes-da-moderacao.ts`, usado pela integração e pelo E2E.

| O quê | Nome provisório |
|---|---|
| Listar a fila | `GET /moderacao/anuncios` (`cursor`, `limite`), `{ itens, proximoCursor }` |
| Item da fila | `id, tipo, titulo, descricao, bairro, cidade, uf, fotos: [{ id, url, verificacao }], motivo, emAnaliseDesde` |
| Contar | `GET /moderacao/anuncios/quantidade`, `{ quantidade }` |
| Liberar | `POST /moderacao/anuncios/<id>/liberacao`, `{ fotos: [{ id, coberta }] }` |
| Suspender | `POST /moderacao/anuncios/<id>/suspensao`, `{ fotos: [id] }` |
| Recusa "o anúncio mudou" | 409 `anuncio_mudou` |
| Motivos | `foto_retida`, `verificacao_atrasada` |
| Auditoria | `anuncio_liberado`, `anuncio_suspenso` |
| Banco | `anuncio_foto.verificacao` (`pendente`, `aprovada`, `coberta`, `retida`), `anuncio.em_analise_desde` |
| Variáveis | `REDIS_URL`, `OPENAI_URL`, `OPENAI_API_KEY`, `OPENAI_PRAZO_EM_MS`, `VERIFICACAO_ATRASO_EM_MS` |
| Página | `/moderacao` |
| Textos e seletores | bloco `TEXTO`, conforme o protótipo aprovado |

No mesmo espírito, o formato público (`fotos: [{ url, coberta }]` no detalhe e `fotoPrincipalCoberta` na lista) está nos tipos `DetalheComCobertura` e `ListaComCobertura` de `suporte/moderacao.ts`. Os seletores da fila no E2E (um `article` por anúncio, `checkbox` "cobrir") também são suposições.

## Simulador da OpenAI

Nenhum arquivo violento ou sexual. O caso é reconhecido pelas **dimensões** da foto: a API e o web recriam o arquivo (os metadados se perdem), mas preservam as dimensões abaixo de 1200 px.

| Altura 97 e largura | Resposta |
|---|---|
| 301 | `sexual` (retida) |
| 302 | `violence` (coberta) |
| 303 | aprovada, depois de 4 s |
| qualquer outra | aprovada |

- **Integração:** `suporte/openai-falsa.ts`, no processo do teste, no formato real de `POST /v1/moderations`. Também falha de propósito (conexão, prazo, `400`, `429`, `500`, corpo inválido e incompleto), segura respostas e guarda o que recebeu.
- **Compose** (dev, E2E e CI): um script Node sem dependências, como o `e2e/suporte/proxy.ts`, que lê as dimensões do marcador SOF do JPEG. Só precisa da tabela acima.
- O E2E desenha a foto no navegador (`canvas`), sem arquivo no repositório.

## Harness

O primeiro ticket implementa o bloco marcado no começo de `apps/api/test/suporte/moderacao.ts` e o que segue.

- **Integração:** contêiner do Redis em `test/suporte/banco-descartavel.ts`; worker no mesmo ambiente do teste (ou em processo filho), só nos testes de moderação; `limparBanco` também esvazia o Redis.
- **Worker nos testes:** mesma configuração da API; duas ou mais fotos ao mesmo tempo (CA-100); logs entram em `lerLogs()`; `matar` precisa de uma trava de tarefa curta (poucos segundos).
- **Compose:** Redis (`noeviction` com persistência), worker e simulador em `compose.yaml` e `compose.e2e.yaml`.
- **Sem relógio real:** os testes recuam `em_analise_desde` no banco e disparam `fila.reconciliar()`. Nunca esperam os 5 ou 10 minutos.
- **Suposições de trava:** quem grava resultado, decide, edita ou encerra trava a linha do anúncio; o worker usa o mesmo `application_name` da API, para `contarConsultasBloqueadas` o ver (CA-100 e CA-105).
- **Limites:** "Ativo uma só vez" não é observável por fora, e o teste confere o estado final. O período de 5 minutos da reconciliação e a soma das esperas das 5 tentativas, de até 5 minutos, são conferidos por revisão nos gates.
- **Conferência feita:** o SQL de apoio (`multiplicar`, `retirarPapel`, a conta no banco antigo) e a resposta da OpenAI falsa foram executados uma vez em um teste temporário, já removido. As colunas novas ainda não existem, então o SQL que as usa não foi executado. O E2E foi só listado.

## Testes existentes que mudam

Não foram alterados agora. Nenhuma asserção afrouxa.

### Apoio comum para um anúncio Ativo

Nos testes que não tratam de moderação, criar em `suporte/publicacao.ts` um `publicarAtivo(cenario, aparelho, envio?)`: publica, aprova por SQL (`verificacao = 'aprovada'` nas fotos e `estado = 'ativo'`) e devolve o id; e um `aprovar(id)` para depois de editar com foto nova. Por SQL, e não pelo worker, para esses arquivos não dependerem de fila nem de simulador; o caminho real é coberto pelos testes de moderação.

### CAs anteriores que mudam

| CA | Onde | O que muda |
|---|---|---|
| CA-37 | `publicacao.test.ts`, os três testes do `describe` | passam a esperar `em_analise` e 404 no público; depois de `aprovar`, as mesmas asserções de Ativo, lista e detalhe. "estado, conta, data... não têm efeito" espera `em_analise` |
| CA-47 | `edicao.test.ts`, "a mudança vale na visita seguinte" e "as fotos podem ser trocadas..." | partir de `publicarAtivo`; com foto nova, asserir `em_analise` e 404, `aprovar`, e então conferir a mudança, com data e posição iguais |
| CA-47 | E2E `publicacao-fluxos.spec.ts`, fluxo de edição com foto nova | esperar a tela de espera e o anúncio no ar antes de recarregar e olhar a lista |
| CA-53 | E2E `publicacao-fluxos.spec.ts`, fluxo principal | a confirmação aparece quando a tela de espera abre o anúncio; a URL esperada passa a ser `\/anuncios\/[0-9a-f-]{36}$`, mais estrita |
| CA-53 | `proprio-anuncio.test.ts`, "traz os dados editáveis..." | `publicarAtivo`; `fotos` do detalhe vira lista de objetos |
| CA-11 | E2E `telas.spec.ts`, "robô de prévia..." | continua com fotos aprovadas e passa a conferir que a imagem é a primeira sem cobertura; o caso coberto está no fluxo 3 |

### Contam com o anúncio Ativo logo após publicar ou editar

Vários passariam **sem provar nada** (a ausência de contato ou de coordenada em uma lista vazia). Por isso trocam `publicar` por `publicarAtivo`.

| Arquivo | Teste ou função | Efeito hoje |
|---|---|---|
| `publicacao-localizacao-e-contato.test.ts` | `publicarEEditarComPontoExato` (CA-42) | passaria no vazio |
| idem | "CA-46 nome e número não aparecem em resposta pública" | passaria no vazio |
| `publicacao-por-cep.test.ts` | CA-59, lista e detalhe públicos; CA-60, "publicar e trocar o local gravam..." | passariam no vazio |
| `encerramento.test.ts` | "CA-79 sai da lista, da busca e do detalhe" | passaria no vazio |
| idem | CA-82, edição contra encerramento | a intenção é um anúncio Ativo |

Pelo navegador, os fluxos de publicação de `publicacao-fluxos.spec.ts` (CA-37, CA-41, CA-45, CA-53, CA-54, CA-56, CA-61) passam a depender do worker e do simulador no `compose.e2e.yaml`. Foto comum é aprovada, e basta usar a URL estrita acima. `publicacao-fotos.test.ts`, `meus-anuncios.test.ts` e `logs-web.spec.ts` não mudam por isso.

### `fotos` como lista de URLs

| Arquivo | Onde | Adaptação |
|---|---|---|
| `detalhe.test.ts` | CA-07, `detalhe.fotos.map(url => ...)` | `map(({ url }) => ...)` e asserir `coberta: false` |
| `proprio-anuncio.test.ts` | mapeamento das fotos do detalhe | o mesmo |
| `busca-por-raio.test.ts` | `CAMPOS_DO_ITEM` e `CAMPOS_DO_DETALHE` | somar só o campo novo da lista; a lista continua fechada |
| `lista.test.ts`, `meus-anuncios.test.ts` | `fotoPrincipal` como texto | não mudam se `fotoPrincipal` continuar URL |

Os SQL que inserem fotos (`ambiente.ts` `gravarFoto`, E2E `sistema.ts` `inserirAnuncio`, `scripts/carga/carga.ts` e o seed) gravam `verificacao = 'aprovada'`.

### Versão atual dos termos

Nenhum teste quebra pela data: o apoio usa a versão atual em tempo de execução, e as datas fixas (`2026-12-23`, `2026-12-25`) continuam antigas. O texto novo precisa manter o que o E2E exige: "telefone", "fotos", "localização aproximada", "primeiro nome", "18 anos", e não voltar a dizer "ainda não disponível".

### Lista fechada de ações de auditoria

A lista é fechada só no banco (`registro_de_auditoria_acao_valida`) e no tipo `Acao`. Nenhum teste a afirma. A migration nova amplia a restrição.

### Fora dos testes

Sem as variáveis novas em `.env.example`, `compose.yaml`, `compose.e2e.yaml` e `scripts/carga/carga.ts`, o RNF-13, o E2E e a carga não passam. **RNF-35:** somar a fila a `pnpm run carga`.

## Verificação no navegador (etapa 06)

- **CA-101:** "Ver mais", "Tentar de novo", lista que não carregou e item de menu sem a contagem.
- **CA-103:** desistir na confirmação.
- **CA-106:** consulta do estado em falha; tela de espera depois de editar com foto nova; anúncio que saiu de Em análise sem ficar Ativo.
- **RNF-37** (persistência, healthcheck e parada do worker) e **RNF-38** (acessibilidade): gates.

## Lacunas

Nenhuma em aberto. Respondidas em 2027-01-01, com a aprovação do protótipo:

1. **CA-109:** a versão nova leva a data do dia da implementação, sempre posterior a `2026-12-31`.
2. **CA-102 e CA-105:** qualquer conjunto de fotos diferente do atual, inclusive com foto faltando, recebe 409. O 400 fica para foto repetida, marcação inválida ou ausente e lista vazia.
3. **CA-99:** as 5 tentativas cabem em até 5 minutos.
