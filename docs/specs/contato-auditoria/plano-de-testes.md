# Contato e auditoria: plano de testes

Fonte: [issue 108](https://github.com/alissonmds00/LostPets-v2/issues/108) (prevalece sobre o `descoberta.md`), [descoberta.md](descoberta.md) e a Política de testes do `CLAUDE.md`. Todos os testes desta feature estão pendentes (`skip` com `pendente: CA-xx`).

São 97 casos de integração e 3 fluxos E2E. Não há unitário novo: o momento em que os dois limites permitem é coberto pela integração, e a mensagem do WhatsApp, pelo fluxo 1.

## Como rodar

```sh
npx -y pnpm@12.30.1 run test:unit
npx -y pnpm@12.30.1 run test:integration  # precisa de Docker
npx -y pnpm@12.30.1 run test:e2e          # precisa de Docker e das portas 3000 a 3002 livres
```

Para ativar um teste: integração, apagar a linha `skip('pendente: CA-xx')`; E2E, trocar `test.skip(titulo, pendente(...), corpo)` por `test(titulo, corpo)`.

## CA → testes

`pedir` é `apps/api/test/integration/contato.test.ts`; `limite` é `contato-limite.test.ts`, `falhas` é `contato-falhas-e-auditoria.test.ts` e `lista` é `quem-pediu.test.ts`, na mesma pasta; `fluxos` é `apps/web/e2e/contato-fluxos.spec.ts`. Nomes abreviados; `(n)` é o número de casos.

| CA | Nível | Arquivo: teste | Casos de borda | Status |
|---|---|---|---|---|
| CA-85 | integração | `pedir`: nome e número nos três tipos (3); anunciante sem a versão nova; logs, respostas públicas e cache; exemplos com DDD 00; publicação recusa o DDD 00 | um pedido com o momento do servidor; nome de quem pediu fora do log; sem cache também nas recusas | pendente |
| CA-85 | E2E | `fluxos`: entrar, pedir, voltar e rever | botões, mensagem com título e link, cópia; contato fora do HTML, da URL e do log do web; 2 toques | pendente |
| CA-86 | integração | `pedir`: sem sessão, sem aceite e outro site; anúncio próprio (3); fora do ar (4); id (2); encerramento na frente e atrás | administrador; 404 igual ao inexistente; nenhum pedido nem registro | pendente |
| CA-86 | E2E | `fluxos`: entrar, pedir, voltar e rever | Entrar, termos e volta sem liberar sozinho; anúncio que saiu do ar com a página aberta | pendente |
| CA-87 | integração | `limite`: 5º e 6º; 20º e 21º; os dois atingidos (2); bordas das janelas (4); administrador; simultâneos; outra conta; limite configurado (2); variável inválida (6) | momento exato da próxima vaga; uma só vaga com 6 pedidos | pendente |
| CA-87 | E2E | `fluxos`: no limite | a tela diz a hora em que poderá pedir | pendente |
| CA-88 | integração | `pedir`: rever no limite; contato trocado; fora do ar (4); "já pediu" antes, depois e de outra conta; 401 e 403 (2); banco fora | sem pedido nem registro novos; "já pediu" sem contato e 404 fora do ar | pendente |
| CA-88 | E2E | `fluxos`: entrar, pedir, voltar e rever; no limite | "Rever contato" traz o número atual, também no limite | pendente |
| CA-89 | integração | `falhas`: em sequência; cinco ao mesmo tempo (2); o banco recusa o segundo; auditoria, banco fora e sem responder (3); confirmação perdida | última vaga; 503 sem efeito nem contato; `sem_confirmacao` e repetir | pendente |
| CA-89 | E2E | `fluxos`: entrar, pedir, voltar e rever | "Tentar de novo" com a API fora | pendente |
| CA-90 | integração | `falhas`: registro do liberado; do negado; nada em rever e nas recusas; auditoria falhando no negado | linha inteira, sem nome nem número; 503 sem contato | pendente |
| CA-91 | integração | `lista`: os cinco estados (5); primeiro nome e ordem; nome atual; conta apagada; vazia; 45 em 20, 20 e 5; pedido novo entre partes; 400 (5); 403 (4); 404 (2); 401 e 403 (2); banco fora | mesmo instante; administrador e anúncio sem dono; sem e-mail, sobrenome nem identificador | pendente |
| CA-91 | E2E | `fluxos`: o anunciante vê a quantidade | Entrar e volta; dia de Brasília; "Conta excluída"; sem pedidos | pendente |
| CA-92 | integração | `lista`: zero, um e vários; alheio, sem dono e inexistente; 50 ids; 400 (3); 401 e 403 (2); banco fora | conta apagada conta; administrador | pendente |
| CA-92 | E2E | `fluxos`: o anunciante vê a quantidade | zero e três em "Meus anúncios"; "Este anúncio é seu" | pendente |
| CA-93 | integração | `pedir`: só a versão anterior | 403 nas quatro operações até aceitar a nova | pendente |
| CA-93 | E2E | `fluxos`: os três | termos sem "ainda não"; alerta a quem pede nos três tipos; alerta ao anunciante de Perdido | pendente |

## Fluxos críticos E2E (3 de no máximo 5)

1. Entrar, aceitar a versão nova, pedir o contato, ver os botões e o alerta, voltar e rever, sem contato no HTML (CA-85, CA-86, CA-88, CA-89, CA-93).
2. Atingir o limite, ler quando poderá pedir de novo e rever um contato já pedido (CA-87, CA-88, CA-93).
3. O anunciante ver a quantidade e abrir "Quem pediu o contato" (CA-91, CA-92, CA-93).

Rodam em 390 e 1440 px.

## Casos de borda do backend por operação

### Pedir

- [ ] Anúncio Ativo de outra conta nos três tipos; exemplo com DDD 00; anunciante sem a versão nova (CA-85)
- [ ] Sem contato nos logs; resposta sem cache (CA-85)
- [ ] Sem sessão: 401; sem aceite e outro site: 403; anúncio próprio, também de administrador e fora do ar: 403 (CA-86)
- [ ] Em análise, Encerrado, Expirado, Suspenso, id malformado e inexistente: 404 (CA-86)
- [ ] Encerramento ao mesmo tempo, nas duas ordens (CA-86)
- [ ] 5º e 6º; 20º e 21º; os dois limites; saída da janela; administrador; simultâneos; outra conta; variável ausente ou inválida (CA-87)

### Rever

- [ ] No limite; contato editado; anúncio que saiu do ar: 404 (CA-88)

### Repetir

- [ ] Em sequência e ao mesmo tempo; falha da auditoria e do banco; confirmação perdida; segundo pedido gravado direto (CA-89)

### Auditar

- [ ] Liberado e negado pelo limite; nada em rever, 401, 403 e 404; registro do negado que não grava: 503 (CA-90)

### Saber se já pediu

- [ ] Antes e depois; pedido só de outra conta; anúncio fora do ar; 401, 403 e 503 (CA-88)

### Listar quem pediu

- [ ] Cinco estados; mais de 20, mesmo instante e pedido novo entre partes (CA-91)
- [ ] Nome composto e alterado; conta apagada; sem pedidos (CA-91)
- [ ] Cursor inválido; quantidade 0, 51 e texto: 400 (CA-91)
- [ ] Outra conta, administrador e sem dono: 403; id: 404; sem sessão: 401; sem aceite: 403; banco fora: 503 (CA-91)
- [ ] Sem e-mail, sobrenome nem identificador; dia de Brasília, na tela (CA-91)

### Contar

- [ ] Zero, um e vários; conta apagada; anúncio alheio ou inexistente fora da resposta (CA-92)
- [ ] Nenhum id, malformado e mais de 50: 400; 401, 403 e 503 (CA-92)

### Termos

- [ ] Aceite só da versão anterior: 403 até aceitar a nova (CA-93)

Dependência externa: não há na API; o WhatsApp é aberto pelo navegador.

## Verificação no navegador (etapa 06)

Comportamentos só de tela que não entram nos três fluxos:

- **CA-85:** falha ao copiar, com o número visível para seleção; pedindo, com o botão parado.
- **CA-86:** pedir sem o aceite (403 na própria página) leva aos termos e volta; "Quem pediu o contato" sem o aceite leva aos termos e volta.
- **CA-89:** toque duplo no botão; falha sem confirmação.
- **CA-91:** "Ver mais" com mais de 20, carregando e em falha; lista que não carregou; cursor inválido no endereço; anúncio de outra conta e inexistente; anúncio fora do ar.
- **CA-92:** sem a contagem, "Meus anúncios" e "Este anúncio é seu" funcionam, só com o link. Pede um modo no proxy que falhe só a contagem.
- **CA-93:** o formulário de publicação sem o aviso de que ninguém vê o contato; texto completo dos termos; alertas ao anunciante de Encontrado e de Doação.
- **RNF-33:** WCAG 2.2 AA; contato liberado, limite, falha e cópia anunciados; ações com 44 px. **RNF-34:** revisão.

**RNF-31:** acrescentar os dois cenários a `scripts/carga/carga.ts` e registrar o resultado no ticket.

## Harness

Tudo abaixo é suposição: a spec deixa os nomes para os tickets. Cada um se ajusta no primeiro bloco de `apps/api/test/suporte/contato.ts` e de `apps/web/e2e/suporte/contato.ts`; as variáveis, em `VARIAVEL_DO_CONTATO` (`apps/api/test/suporte/ambiente.ts`).

| Suposição | Nome provisório |
|---|---|
| Pedir ou rever | `POST /anuncios/<id>/contato`, resposta `{ nome, whatsapp }` |
| Saber se já pediu | `GET /anuncios/<id>/contato/pedido`, resposta `{ jaPediu }` |
| Listar quem pediu | `GET /conta/anuncios/<id>/pedidos` (`cursor`, `limite`), itens `{ primeiroNome, pedidoEm }` ou `{ contaExcluida: true, pedidoEm }`, com `proximoCursor` |
| Contar | `GET /conta/pedidos-de-contato?anuncio=<id>&anuncio=<id>`, resposta `{ quantidades: { "<id>": n } }` |
| Recusas novas | 429 `limite_de_contatos` com `proximaVaga`; 403 `anuncio_proprio` |
| Banco | tabela `pedido_de_contato` (`anuncio_id`, `conta_id`, `pedido_em`); ação `contato_pedido`; resultado `falha` no negado |
| Variáveis | `CONTATO_LIMITE_EM_24_HORAS` e `CONTATO_LIMITE_EM_30_DIAS` |
| Tela | página em `/anuncios/<id>/pedidos`; textos do protótipo aprovado; cada pedido é um `listitem` |

- **Trava (CA-86 e CA-89):** os testes de ordem com o encerramento supõem que o pedido espera a linha do anúncio.
- **Falha no navegador (CA-89):** o fluxo 1 derruba a API entre o web e ela. Se o navegador pedir o contato direto à API, o ticket troca por `page.route`.
- **Apoios ampliados:** `ambiente.ts`, `identidade.ts` e `publicacao.ts` aceitam `variaveis`, para o limite configurado.
- **Conferência feita:** com os `skip` apagados em cópias temporárias (já removidas), 93 dos 96 casos de integração de então falharam pela falta da feature. Os 3 que passam já valem hoje: a publicação recusa o DDD 00, e "Quem pediu o contato" de um id inexistente dá 404 (2), porque a rota ainda não existe. O E2E só foi listado, não executado.

## Testes existentes que mudam

Não foram alterados agora.

| Arquivo | Teste ou função | O que muda |
|---|---|---|
| `apps/web/e2e/autenticacao-fluxos.spec.ts` | `CA-26 CA-30 CA-34 CA-35 RNF-07 do anúncio, "Entrar"...` | `toContainText(AINDA_NAO_DISPONIVEL)` passa a esperar "Ver contato", e sai o `toHaveCount(0)` de botões `/entrar\|contato\|whatsapp\|ligar/i` para quem entrou |
| `apps/api/test/suporte/ambiente.ts` | `limparBanco` | o `TRUNCATE` inclui `pedido_de_contato`; sem isso, a chave estrangeira derruba toda a integração |
| `apps/web/e2e/suporte/sistema.ts` | `limpar` | o mesmo |
| `apps/web/e2e/suporte/autenticacao.ts` | `limpar` | o mesmo |

- `publicacao-fluxos.spec.ts` (CA-37) exige "telefone", "fotos" e "localização aproximada" na tela de aceite: a versão nova dos termos precisa manter os três.
- Nenhum teste afirma os números dos contatos do seed, a frase antiga de "Este anúncio é seu" nem o aviso do formulário: a troca deles não quebra a suíte.
- Fora dos testes, mas sem isso o E2E e a carga não sobem: as duas variáveis em `.env.example`, `compose.yaml`, `compose.e2e.yaml` e `scripts/carga/carga.ts`.

## Lacunas

Nenhuma aberta. O usuário decidiu em 2026-12-31:

1. **CA-86:** o anunciante recebe 403 no próprio anúncio em qualquer estado.
2. **CA-87:** só as quantidades (5 e 20) são configuráveis no `.env`.
3. **CA-92:** a falha da contagem é conferida só no navegador, na etapa 06, sem teste automático.
