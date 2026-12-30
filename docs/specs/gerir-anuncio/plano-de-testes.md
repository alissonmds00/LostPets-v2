# Gerir anúncio: plano de testes

Fonte: [issue 95](https://github.com/alissonmds00/LostPets-v2/issues/95) (prevalece sobre o `descoberta.md`), [descoberta.md](descoberta.md) e a Política de testes do `CLAUDE.md`. Todos os testes desta feature estão pendentes (`skip` com `pendente: CA-xx`).

São 92 casos de integração e 3 fluxos E2E. Não há unitário novo: a tabela de desfechos por tipo é coberta pela integração, e o dia de Brasília é conferido no fluxo 2.

## Como rodar

```sh
npx -y pnpm@12.30.1 run test:unit
npx -y pnpm@12.30.1 run test:integration  # precisa de Docker
npx -y pnpm@12.30.1 run test:e2e          # precisa de Docker e das portas 3000 a 3002 livres
```

Para ativar um teste: integração, apagar a linha `skip('pendente: CA-xx')`; E2E, trocar `test.skip(titulo, pendente(...), corpo)` por `test(titulo, corpo)`.

## CA → testes

`lista` é `apps/api/test/integration/meus-anuncios.test.ts`; `encerrar` é `encerramento.test.ts` e `falhas` é `encerramento-falhas-e-auditoria.test.ts`, na mesma pasta; `fluxos` é `apps/web/e2e/encerramento-fluxos.spec.ts`. Nomes abreviados; `(n)` é o número de casos.

| CA | Nível | Arquivo: teste | Casos de borda | Status |
|---|---|---|---|---|
| CA-75 | integração | `lista`: os cinco estados, só da conta; administrador; 45 em 20, 20 e 5; publicar e encerrar entre partes; 400 (5); banco fora | outra conta, sem dono e exemplos; sem contato nem coordenada; mesmo instante | pendente |
| CA-76 | integração | `lista`: campos e ações de cada item | chaves exatas; foto de menor ordem; desfecho e data só no Encerrado | pendente |
| CA-76 | E2E | `fluxos`: Em análise | estado por escrito, texto de apoio e ações dos cinco; Ativo abre a página; dia de Brasília às 23:30 | pendente |
| CA-77 | integração | `lista`: quem nunca publicou | lista vazia sem cursor, com anúncios de outros no banco | pendente |
| CA-77 | E2E | `fluxos`: Em análise | frase e botão de publicar | pendente |
| CA-78 | E2E | `fluxos`: pelo próprio anúncio; Em análise | bloco "Este anúncio é seu"; seção no topo do Perfil; aviso de limite | pendente |
| CA-79 | integração | `encerrar`: tipo, estado e desfecho (14); fora da lista, da busca e do detalhe; vaga do limite; data do servidor | detalhe 404 também para o anunciante; fotos e contato ficam; data e estado no pedido ignorados | pendente |
| CA-79 | E2E | `fluxos`: pelo próprio anúncio | fora da lista e "não está disponível" | pendente |
| CA-80 | integração | `encerrar`: desfecho inválido na API (7) e em um já Encerrado (1); banco aceita (7) e recusa (14); migration; seed | ausente, vazio, nulo, desconhecido, não texto, de outro tipo; desfecho ou data em cada estado não Encerrado | pendente |
| CA-81 | integração | `lista`: sem sessão; sem aceite (2) | 401; 403 com nenhum aceite e com o antigo | pendente |
| CA-81 | integração | `encerrar`: Expirado e Suspenso (2); alheio (2); sem dono; id (2); sessão, aceite e origem (3); suspenso com o pedido em curso | administrador; nada muda e nenhum registro | pendente |
| CA-81 | E2E | `fluxos`: pelo próprio anúncio; Em análise | Entrar e termos, com volta, em `/anuncios/<id>/encerrar`; Entrar, com volta, em `/meus-anuncios` | pendente |
| CA-82 | integração | `encerrar`: repetição; simultâneos; outro desfecho (2); edição depois e antes (2); ver o próprio (5) | uma data e um registro; fica o primeiro; edição inteira ou 409 | pendente |
| CA-82 | E2E | `fluxos`: falhar e tentar de novo | outro aparelho encerrou primeiro: a tela mostra o gravado | pendente |
| CA-83 | integração | `falhas`: registro exato; log sem conteúdo (RNF-28); auditoria, banco fora e sem responder (3); banco caindo no meio; confirmação perdida | sem desfecho na auditoria e no log; 503 sem efeito; `sem_confirmacao` e repetir | pendente |
| CA-83 | E2E | `fluxos`: falhar e tentar de novo | escolha mantida e "Tentar de novo" | pendente |
| CA-84 | E2E | `fluxos`: pelo próprio anúncio | pergunta, só os de Perdido, nenhum marcado, consequência acima do botão, sem escolha nada é enviado, confirmação e item Encerrado, 3 toques | pendente |

## Fluxos críticos E2E (3 de no máximo 5)

1. Encerrar pelo próprio anúncio, ver a confirmação e o anúncio fora da lista pública (CA-78, CA-79, CA-81, CA-84).
2. Entrar em "Meus anúncios" sem nada, depois com um em cada estado, e abrir a edição do Em análise (CA-76, CA-77, CA-78, CA-81).
3. Falhar ao encerrar, tentar de novo, concluir e, em outro anúncio, chegar atrasado (CA-82, CA-83).

Rodam em 390 e 1440 px.

## Casos de borda do backend por operação

### Listar os próprios anúncios

- [ ] Só os da conta, nos cinco estados; sem os de outra conta nem os sem dono (CA-75)
- [ ] Mais de 20; mesmo instante; publicação e encerramento entre partes (CA-75)
- [ ] Conta sem anúncios: vazia, sem cursor (CA-77)
- [ ] Cursor inválido; quantidade 0, 51 e texto: 400 (CA-75)
- [ ] Administrador só vê os dele (CA-75)
- [ ] Ações por estado; desfecho e data só em Encerrado (CA-76)
- [ ] Sem contato nem coordenada (CA-75)
- [ ] Sem sessão: 401; sem aceite: 403 (CA-81)
- [ ] Banco indisponível: 503 (CA-75)

### Encerrar

- [ ] Cada combinação aceita, em Ativo e em Em análise (CA-79)
- [ ] Fora da lista, da busca por raio e do detalhe; vaga do limite (CA-79)
- [ ] Desfecho ausente, vazio, desconhecido, de outro tipo: 400, também em um já Encerrado (CA-80)
- [ ] Gravação direta no banco recusada (CA-80)
- [ ] Expirado e Suspenso: 409; alheio, sem dono e administrador: 403; id: 404 (CA-81)
- [ ] Sem sessão: 401; sem aceite e outro site: 403 (CA-81)
- [ ] Mesmo desfecho em sequência e ao mesmo tempo; outro desfecho: 409; junto com edição (CA-82)
- [ ] Falha da auditoria e do banco: 503 sem efeito; confirmação perdida (CA-83)
- [ ] Desfecho fora da auditoria e dos logs (CA-83)

### Ver o próprio anúncio

- [ ] Encerrado traz desfecho e data; os outros estados, não (CA-82)

### Migration e seed

- [ ] Encerrado anterior à feature ganha desfecho e data; o Bento vira Reencontrado (CA-80)

Lista vazia, paginação, duplicidade, concorrência e idempotência estão acima. Datas e fusos: a data é o instante do servidor, e o dia de Brasília é da tela (CA-76). Dependência externa: não há, e encerrar não toca no armazenamento.

## Verificação no navegador (etapa 06)

Comportamentos só de tela que não entram nos três fluxos:

- **CA-75:** "Ver mais" com mais de 20, carregando e em falha; lista que não carregou; cursor inválido no endereço.
- **CA-76:** títulos e cidades compridos.
- **CA-78:** editar um anúncio fora do ar leva a "Meus anúncios".
- **CA-81:** `/meus-anuncios` sem o aceite leva aos termos e volta; em `encerrar`, Expirado, Suspenso, de outra conta, inexistente e anúncio que não carregou.
- **CA-82:** abrir `encerrar` de um já Encerrado.
- **CA-83:** gravando, com as outras ações paradas; mensagem da falha sem confirmação.
- **CA-84:** os desfechos de Encontrado e de Doação; erro junto da pergunta, com o foco.
- **RNF-29:** WCAG 2.2 AA, confirmação e falha anunciadas, ações com 44 px. **RNF-30:** revisão.

**RNF-27:** acrescentar o cenário a `scripts/carga/carga.ts` e registrar o resultado no ticket.

## Harness

O que a spec deixa para os tickets está só no primeiro bloco de cada arquivo de apoio.

| Suposição | API (`apps/api/test/suporte/encerramento.ts`) e web (`apps/web/e2e/suporte/encerramento.ts`) |
|---|---|
| Caminhos | `GET /conta/anuncios` (`cursor`, `limite`); `POST /conta/anuncios/<id>/encerramento` |
| Campos | pedido e respostas com `desfecho` e `encerradoEm`; item com `podeEditar` e `podeEncerrar` |
| Valores | `reencontrado`, `adotado`, `outro` |
| Banco | colunas `desfecho` e `encerrado_em` (repetidas no apoio da web); ação `anuncio_encerrado` |
| Código novo | `anuncio_ja_encerrado`, 409 |
| Tela | textos do protótipo aprovado; item como `article` com o título em um cabeçalho |

- **Migration (CA-80):** o teste cria um banco à parte no mesmo PostGIS, aplica até `0012_indice_do_local`, grava Encerrados e só então aplica o resto.
- **Banco que recusa Encerrado sem desfecho:** o apoio novo grava Ativo e muda em um comando só.
- **Conferência feita:** com os `skip` apagados em uma cópia temporária, a integração falhou só pela falta da feature (85 dos 91 casos de então; o do já Encerrado com desfecho inválido veio depois). Os 6 que passam hoje são afirmações que já valem: 404 de id inexistente (2) e anúncio não Encerrado sem desfecho (4). O E2E só foi listado, não executado.

## Testes existentes que mudam

Quando a migration passar a exigir desfecho e data em Encerrado, o apoio que grava esse estado quebra. O ticket da migration preenche os dois (por exemplo, `outro` e o momento atual) em:

- `apps/api/test/suporte/ambiente.ts`: `inserirAnuncio` e `mudarEstado`, usados por `lista`, `detalhe`, `busca-por-raio`, `edicao`, `proprio-anuncio` e os de publicação.
- `apps/web/e2e/suporte/sistema.ts`: `inserirAnuncio`, usado por `fluxos.spec.ts` e `telas.spec.ts`.

A mesma migration inclui `anuncio_encerrado` na restrição de ações da auditoria.

## Decisões

Aprovadas pelo usuário em 2026-12-30, com o protótipo:

1. **Migration (CA-80):** um Encerrado antigo recebe Outro e o momento da migration; o seed passa o Bento a Reencontrado.
2. **Já Encerrado e desfecho que o tipo não aceita (CA-80 e CA-82):** 400, porque a entrada é conferida antes do estado.
