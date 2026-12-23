# Listagem pública de pets: plano de testes

Fonte: [issue 2](https://github.com/alissonmds00/LostPets-v2/issues/2) (prevalece sobre o `descoberta.md`), [descoberta.md](descoberta.md) e a Política de testes do `CLAUDE.md`. Todos os testes estão pendentes.

## Como rodar

```sh
npx -y pnpm@12.30.1 --filter @lost-pets/api run test:unit         # 12 pendentes
npx -y pnpm@12.30.1 --filter @lost-pets/api run test:integration  # 88 pendentes
npx -y pnpm@12.30.1 --filter @lost-pets/web run test:e2e          # 37 pendentes (34 testes; os 3 fluxos repetem no desktop)
```

Não precisam de Docker, servidor nem navegador enquanto estiverem pendentes. Com Node 22 o pnpm avisa que o projeto pede Node 24.

**Para ativar um teste:** em `apps/api`, apague a linha `skip('pendente: CA-xx')`. Em `apps/web/e2e`, troque `test.skip(titulo, pendente(...), corpo)` por `test(titulo, corpo)`. Antes disso, o harness precisa existir (ver abaixo): hoje `obterAmbiente`, `obterSistema` e `tempoDecorrido` só lançam `TODO`.

**O que está verificado:** as três suítes terminam com sucesso, sem executar nenhum corpo de teste, e os arquivos passam na checagem de tipos. Os asserts, os seletores de tela e o harness nunca rodaram contra código real.

## CA → testes

Arquivos: `lista`, `detalhe`, `saude-falhas-e-logs` e `gravacao-e-seed` são `apps/api/test/integration/*.test.ts`; `tempo-decorrido` é `apps/web/src/anuncios/tempo-decorrido.test.ts`; `fluxos`, `telas` e `logs-web` são `apps/web/e2e/*.spec.ts`. Nomes abreviados; `(n)` é o número de casos.

| CA | Nível | Arquivo: teste | Casos de borda | Status |
|---|---|---|---|---|
| CA-01 | integração | `lista`: só os Ativos, em ordem; desempata pelo id; foto principal é a de menor ordem (3) | quatro estados não visíveis; mesmo instante; fotos fora de ordem | pendente |
| CA-02 | integração | `lista`: 45 em 20, 20 e 5; múltiplo exato; microssegundos; limite (3) | empates nas fronteiras; sem parte vazia no fim; limites 1, 20 e 50 | pendente |
| CA-02 | E2E | `fluxos`: fluxo 2 · `telas`: "Ver mais" como link; enquanto carrega | sem JavaScript; toque duplo | pendente |
| CA-03 | integração | `lista`: publicado depois da primeira parte; item do cursor deixa de ser Ativo (2) | mudança entre duas partes | pendente |
| CA-04 | integração | `lista`: nenhum Ativo; nenhum Ativo do tipo (2) | vazio sem cursor | pendente |
| CA-04 | E2E | `telas`: vazio com filtro; vazio sem filtro (2) | saída só quando há filtro | pendente |
| CA-05 | integração | `lista`: filtro em todas as partes (3); cursor de lista sem filtro | cursor combinado com filtro; pedido repetido | pendente |
| CA-05 | E2E | `fluxos`: fluxo 2 · `telas`: enquanto carrega | recarregar | pendente |
| CA-06 | integração | `lista`: 400 no formato padrão (9); cursor verdadeiro estragado (3); alterado e bem formado é aceito; código estável; parâmetro desconhecido | tipo vazio; limite 0, 51, -1, `abc`, 1.5; cursor truncado, ilegível, de outro formato | pendente |
| CA-06 | E2E | `telas`: endereço inválido (tipo e cursor ilegível) (2) | saída para a lista | pendente |
| CA-07 | integração | `detalhe`: todos os campos, fotos na ordem; opcional ausente (2) | ausente, e não `null` | pendente |
| CA-07 | E2E | `fluxos`: fluxo 1 · `telas`: foto única; andamento na própria lista | sexo por extenso; sem rótulo vazio; sem controles com 1 foto | pendente |
| CA-08 | integração | `detalhe`: não Ativo igual a inexistente (4); id malformado (6) | UUID v4, injeção, id longo | pendente |
| CA-08 | E2E | `fluxos`: fluxo 3 · `telas`: andamento na lista; 404 com a API lenta | status 404 da página, sem tela de carregamento antes | pendente |
| CA-09 | integração | `detalhe`: lista e detalhe sem contato nem coordenada | corpo, cabeçalhos e nomes de campo | pendente |
| CA-09 | E2E | `fluxos`: fluxo 1 | HTML servido e DOM | pendente |
| CA-10 | E2E | `fluxos`: fluxo 1 | nenhum botão nem link de contato | pendente |
| CA-11 | E2E | `telas`: robô de prévia (WhatsApp e Facebook) (2) | HTML sem JavaScript; URL absoluta | pendente |
| CA-12 | E2E | `telas`: faixa ligada; faixa desligada (2) | lista, filtro, endereço inválido, detalhe, indisponível, falha | pendente |
| CA-13 | integração | `saude-falhas-e-logs`: 200; 503 sem banco e volta (2) | sem detalhe interno; recuperação | pendente |
| CA-14 | integração | `saude-falhas-e-logs`: consulta acima de 3 s (2); banco fora do ar (2) | 2,9 a 5 s; consulta cancelada; recuperação | pendente |
| CA-14 | E2E | `telas`: API fora ou sem resposta, na lista e no detalhe (4); só "Ver mais" falha | espera de 5 s; itens preservados | pendente |
| CA-15 | integração | `gravacao-e-seed`: segunda execução; outro dia; ao menos uma foto (3) | mesmos ids, contagens e arquivos; datas andam 10 dias | pendente |
| CA-16 | unitário | `tempo-decorrido`: tempo (9) e texto com a data (5) | virada do dia, mês e ano; ano na data quando não é o corrente; bissexto; Doação; data sem deslocar | pendente |
| CA-16 | integração | `detalhe`: dia sem deslocar, publicação em UTC | publicação às 23h30 em São Paulo | pendente |
| CA-16 | E2E | `telas`: "hoje", "há 1 dia", "há 12 dias" (3); Doação | lista sem a data; detalhe com "(D de mês)" | pendente |
| CA-17 | E2E | `telas`: foto que falha, na lista e no detalhe (2) | cartão continua clicável | pendente |
| CA-18 | integração | `gravacao-e-seed`: limites aceitos; recusas (12); dia da publicação aceito; obrigatórios (11); sexta foto depois; segundo contato | 80, 1.000 e 120 acentuados; data no fuso; sexo e porte fora da lista | pendente |
| CA-19 | integração | `saude-falhas-e-logs`: logs da API, 200 (3); 400 e 404 (2); 503 | código no log igual ao devolvido | pendente |
| CA-19 | E2E | `logs-web`: lista, filtro, detalhe, indisponível, endereço inválido, API fora (7) | sucesso e falha; sem contato nem coordenada | pendente |

## Fluxos críticos E2E (3 de no máximo 5)

1. Lista até o detalhe e volta, sem contato no HTML (CA-07, CA-09, CA-10).
2. Filtro por Doação e "Ver mais", sem repetir e mantendo o filtro ao recarregar (CA-02, CA-05).
3. Link de anúncio não Ativo mostra a página de indisponível com saída (CA-08).

`telas.spec.ts` e `logs-web.spec.ts` não acrescentam fluxos: cobrem o que só existe na tela ou no servidor web, como a spec permite em "Decisões de teste". Rodam só em 390 px; os fluxos rodam em 390 e 1440 px.

## Casos de borda do backend por operação

Marque quando o teste estiver ativo e verde.

### `GET /anuncios`

- [ ] Tipo inexistente ou vazio: 400 (CA-06)
- [ ] Limite 0, 51, negativo, fracionário ou não numérico: 400 (CA-06)
- [ ] Cursor truncado, ilegível ou de outro formato: 400 (CA-06)
- [ ] Cursor alterado, mas bem formado: aceito (CA-06)
- [ ] Parâmetro desconhecido ignorado (CA-06)
- [ ] Nenhum Ativo, com e sem filtro: 200 vazio, sem cursor (CA-04)
- [ ] Total múltiplo exato do limite (CA-02)
- [ ] Mesmo instante e diferença de microssegundos (CA-01, CA-02)
- [ ] Anúncio novo, ou item do cursor encerrado, entre duas partes (CA-03)
- [ ] Cursor com filtro (CA-05)
- [ ] Em análise, Encerrado, Expirado e Suspenso ausentes (CA-01)

### `GET /anuncios/{id}`

- [ ] Malformado, inexistente ou não Ativo: 404 idêntico (CA-08)
- [ ] Opcionais ausentes omitidos (CA-07)
- [ ] Data do ocorrido sem deslocamento de fuso (CA-16)

### Ambas as leituras

- [ ] Sem credencial: permitido, sem contato nem coordenada (CA-09)
- [ ] Banco fora do ar ou consulta acima de 3 s: 503 padrão (CA-14)
- [ ] Logs da API com código da requisição, sem contato nem coordenada (CA-19)

### `GET /health`

- [ ] Banco indisponível: 503 sem detalhe interno (CA-13)

### Seed e gravação

- [ ] Segunda execução não duplica (CA-15)
- [ ] Execução em outro dia atualiza as datas, sem duplicar (CA-15)
- [ ] Data do ocorrido ausente em Perdido ou Encontrado, presente em Doação, futura ou posterior à publicação: recusada (CA-18)
- [ ] Sexo ou porte fora da lista, texto acima do limite, obrigatório ausente, sexta foto, ordem repetida ou segundo contato: recusados (CA-18)

Não se aplicam: papel errado e recurso de outro usuário (não há contas) e escrita concorrente pela API (as rotas são só de leitura).

## Suposições que os testes fazem

A spec não define estes pontos; o ticket que decidir diferente ajusta o teste no mesmo commit.

- Nomes de campo do JSON, do erro e do log: concentrados em `apps/api/test/suporte/contrato.ts`.
- Valores gravados de estado, espécie, porte e sexo (`macho`, `femea`), e ordem de foto de 1 a 5: em `suporte/ambiente.ts`.
- Empate de publicação em id decrescente; limite fracionário é inválido; cursor com lixo no fim é ilegível.
- Tela: "Ver mais", "Doação" (com `aria-current`) e as saídas são links; "Anterior" e "Próxima" são botões; carregamento usa `role="status"` ou `aria-busy`.
- Textos sem redação exata na spec (explicação do contato, lista vazia) são procurados por trecho.
- O log do web é uma linha JSON com `codigoDaRequisicao` e o caminho pedido.

## Harness: o que o walking skeleton precisa entregar

1. **Integração:** instalar Testcontainers (PostGIS e LocalStack 4.12) e um cliente PostgreSQL; implementar `obterAmbiente`; conferir se o Vitest emite os metadados de decorator que o NestJS usa.
2. **Gravação direta:** `inserirAnuncio` usa SQL sem validação da aplicação; sem isso o CA-18 não testa o banco.
3. **E2E:** implementar `obterSistema` com banco descartável e dados próprios. O seed não basta: o fluxo 2 precisa de mais de 20 Doações.
4. **Proxy de falhas entre web e API:** as páginas são montadas no servidor, fora do alcance de `page.route` (CA-14).
5. **Duas instâncias do web**, com e sem a faixa (`E2E_BASE_URL` e `E2E_BASE_URL_SEM_DEMONSTRACAO`), `webServer` no `playwright.config.ts` e `playwright install chromium`.
6. **CA-16:** decidir onde ficam o cálculo e o texto com a data e mover o teste unitário para junto deles. `apps/web` não tem executor de testes unitários.
7. **CA-06:** implementar `montarCursor` no formato de cursor escolhido.
8. **CA-15:** o seed precisa aceitar o dia de referência (parâmetro ou variável), para o teste simular outro dia.
9. **CA-19, logs do web:**
   - O web grava uma linha JSON por requisição, com código da requisição e caminho, também nas respostas 404 e nas falhas. Segundo a documentação do Next.js, o log de requisições recebidas (`logging.incomingRequests`) só existe em desenvolvimento; em produção é preciso registrar no próprio código (por exemplo, no `proxy.ts`).
   - Os E2E sobem o web em modo de produção (`next build` e `next start`) como processo filho ou contêiner e guardam stdout e stderr.
   - `obterSistema` expõe `lerLogsDoWeb` e `limparLogsDoWeb`.
10. Preencher a tabela de comandos do `CLAUDE.md`.

## Riscos e limites conhecidos

- **CA-08 e streaming do Next.js:** segundo a documentação, `notFound()` chamado depois que a resposta começou a ser transmitida (por exemplo, com `loading.tsx`) mantém o status 200. Por isso o detalhe não pode ter tela de carregamento antes de saber se o anúncio existe; o andamento fica na lista.
- **CA-14:** o teste prende a consulta com um bloqueio de tabela. Um `lock_timeout` sozinho também passaria; a implementação precisa de `statement_timeout`.
- **CA-16:** a virada do dia só é verificada no unitário, porque o E2E não controla o relógio do servidor. Os E2E de data podem falhar se rodarem exatamente à meia-noite de São Paulo.
- **CA-10, CA-11, CA-12 e CA-17** só existem na tela e não têm teste de integração: só ficam verificáveis com o sistema inteiro no ar. O mesmo vale para a parte do CA-19 no web.
- **Requisitos não funcionais** (RNF-01 a RNF-06) não têm CA: ficam com o script de carga, a CI e os gates.

## Decisões sobre as lacunas

Respondidas pelo usuário e registradas na spec.

| CA | Decisão | Onde é verificada |
|---|---|---|
| CA-06 | Só cursor em formato inválido dá 400. Não há assinatura: alterado e bem formado é aceito | `lista` |
| CA-07, CA-16 | A lista mostra só o tempo decorrido; o detalhe mostra também a data, como em "há 2 dias (21 de dezembro)" | `tempo-decorrido`, `telas` |
| CA-07 | Sexo é Macho ou Fêmea; quando não se sabe, fica sem informar e não aparece | `gravacao-e-seed`, `fluxos`, `telas` |
| CA-08 | A página também responde HTTP 404, com prioridade sobre tela de carregamento; o andamento é indicado na lista | `fluxos`, `telas` |
| CA-15 | Rodar o seed em outro dia atualiza as datas dos exemplos, sem duplicar | `gravacao-e-seed` |
| CA-19 | Vale para os logs da API e do web | `saude-falhas-e-logs`, `logs-web` |
