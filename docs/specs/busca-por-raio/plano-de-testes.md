# Busca por raio: plano de testes

Fonte: [issue 83](https://github.com/alissonmds00/LostPets-v2/issues/83) (prevalece sobre o `descoberta.md`), [descoberta.md](descoberta.md) e a Política de testes do `CLAUDE.md`. Todos os testes desta feature estão pendentes (`skip` com `pendente: CA-xx`).

## Como rodar

```sh
npx -y pnpm@12.30.1 run test:unit
npx -y pnpm@12.30.1 run test:integration  # precisa de Docker
npx -y pnpm@12.30.1 run test:e2e          # precisa de Docker e das portas 3000 a 3002 livres
```

Para ativar um teste: integração e unitário, apagar a linha `skip('pendente: CA-xx')`; E2E, trocar `test.skip(titulo, pendente(...), corpo)` por `test(titulo, corpo)`. Unitários também trocam o `TODO` pelo `expect`.

## CA → testes

`busca` é `apps/api/test/integration/busca-por-raio.test.ts`; `visitante` é `cep-do-visitante.test.ts` e `índice` é `indice-espacial.test.ts`, na mesma pasta; `distância` e `ponto` são `apps/web/src/anuncios/distancia.test.ts` e `ponto-de-partida.test.ts`; `fluxos` é `apps/web/e2e/busca-fluxos.spec.ts`. Nomes abreviados; `(n)` é o número de casos.

| CA | Nível | Arquivo: teste | Casos de borda | Status |
|---|---|---|---|---|
| CA-64 | integração | `busca`: cada raio (5); norte e sul (2); origem cidade; não Ativo; banco indisponível | logo dentro e logo fora; ordem por data; metros, não graus; 503 na lista e no detalhe | pendente |
| CA-65 | integração | `busca`: raio com cada tipo (3); "Ver mais"; publicado ou retirado entre partes | empates na fronteira; 20, 20 e 5; cursor de item que saiu | pendente |
| CA-65 | E2E | `fluxos`: perto de mim | trocar tipo mantém o raio; trocar raio mantém o tipo e volta ao começo; "Ver mais" com o ponto mudado em outra aba | pendente |
| CA-66 | integração | `busca`: raio inválido (7); raio sem ponto; ponto inválido (7); fora do Brasil | lista com e sem raio, e detalhe; código próprio; sem detalhe interno | pendente |
| CA-66 | E2E | `fluxos`: perto de mim | `?raio=3` mostra "Não entendemos este endereço" | pendente |
| CA-67 | E2E | `fluxos`: perto de mim | permissão já concedida não dispara pedido; um toque | pendente |
| CA-68 | E2E | `fluxos`: sem a localização | negada, margem, fora do Brasil, indisponível, demorada; CEP aberto; o ponto anterior e o filtro continuam | pendente |
| CA-69 | integração | `visitante`: aceita (3); sem aceite; sem limite; 400 (6); 404 (2); banco indisponível | hífen, espaços; nenhum pedido ao ViaCEP | pendente |
| CA-69 | E2E | `fluxos`: sem a localização | CEP curto e desconhecido; `40020-000` filtra em 10 km | pendente |
| CA-70 | integração | `busca`: ponto arredondado; fora de logs e banco (RNF-24). `visitante`: ponto da tabela (2); CEP e ponto fora de logs e banco | muitas casas mudariam o resultado; recusas e 503 | pendente |
| CA-70 | E2E | `fluxos`: perto de mim; sem a localização | nada exato sai do navegador; cookie de sessão; URL só com o raio; log do web (RNF-24) | pendente |
| CA-70 | unitário | `ponto`: gravar e ler | grade de 0,01; sem CEP no valor | pendente |
| CA-71 | integração | `busca`: distâncias (8); antes de arredondar; ponto sem raio; centro da cidade; sem ponto (3); sem coordenada (3); 404 com ponto (5) | 0, 1,93 e 2,05 km; inteiro mais próximo; lista e detalhe; aparelho, CEP e cidade | pendente |
| CA-71 | E2E | `fluxos`: perto de mim | textos no cartaz e no detalhe; nada sem ponto | pendente |
| CA-71 | unitário | `distância`: texto (6) | separador de milhar; centro da cidade | pendente |
| CA-72 | integração | `busca`: raio vazio (5) | lista vazia, sem cursor; raio não aumenta | pendente |
| CA-72 | E2E | `fluxos`: raio sem anúncios | 10, 25 e 50 km; em 50, só "Ver o Brasil todo" | pendente |
| CA-73 | E2E | `fluxos`: os três | link sem ponto, que mantém o raio ao informar o local; cookie ilegível ou fora do Brasil; "Limpar" | pendente |
| CA-73 | unitário | `ponto`: cookie que não se entende (9) | vazio, solto, mal codificado, incompleto, fora da faixa | pendente |
| CA-74 | integração | `índice`: raios de 2 e 50 km (2) | 10 mil anúncios e `ANALYZE`, sem forçar o planejador | pendente |

## Fluxos críticos E2E (3 de no máximo 5)

1. "Perto de mim", permitir, ver as distâncias, trocar o tipo e o raio, limpar (CA-65, CA-66, CA-67, CA-70, CA-71, CA-73).
2. Permissão negada, informar o CEP, ver a lista filtrada e as demais falhas do aparelho (CA-68, CA-69, CA-70, CA-73).
3. Raio sem anúncios, ampliar e ver o Brasil todo (CA-72, CA-73).

Rodam em 390 e 1440 px.

## Casos de borda do backend por operação

### Listar anúncios

- [ ] Logo dentro e logo fora de cada raio; norte e sul; origem cidade; não Ativo (CA-64)
- [ ] Raio com tipo; partes sem repetir nem pular; publicado ou retirado no meio (CA-65)
- [ ] Raio inválido; sem ponto; ponto incompleto, texto, fora da faixa; fora do Brasil (CA-66)
- [ ] Ponto arredondado antes da busca; nada nos logs nem no banco (CA-70)
- [ ] Ponto sem raio; sem ponto igual a hoje; sem coordenada (CA-71)
- [ ] Raio vazio sem cursor (CA-72)
- [ ] Volume com índice espacial (CA-74)
- [ ] Banco indisponível: 503 (CA-64)

### Ver anúncio

- [ ] 0, abaixo de 2 km, 2 km e acima; origem cidade; sem ponto (CA-71)
- [ ] Ponto inválido, incompleto ou fora do Brasil: 400 (CA-66)
- [ ] Inexistente ou não Ativo com ponto: 404 (CA-71)
- [ ] Banco indisponível: 503 (CA-64)

### Consultar CEP como visitante

- [ ] Com e sem hífen e espaços, sem sessão, sem aceite, sem limite, sem ViaCEP (CA-69)
- [ ] 7 e 9 dígitos, letras, vazio, ausente, número: 400; fora da tabela: 404; banco fora: 503 (CA-69)
- [ ] Ponto na grade; CEP e ponto fora dos logs e do banco (CA-70)

As três operações funcionam sem sessão. A consulta de quem publica continua em `cep.test.ts` (CA-58). Idempotência, duplicidade, datas, fusos e dependência externa não se aplicam: a feature só lê e não chama o ViaCEP.

## Harness

- **Nomes que a spec deixa para os tickets:** `apps/api/test/suporte/busca.ts` (parâmetros, caminho do CEP do visitante, campo e formas da distância, códigos) e `apps/web/e2e/suporte/busca.ts` (parâmetro do raio, cookie, textos e controles da tela).
- **Distâncias esperadas:** pontos na grade de 0,01 grau, com a distância tirada dos comprimentos publicados do grau no WGS84. Conferidas uma vez no PostGIS, no esferoide e na esfera; nenhum ponto fica a menos de 0,8% de um raio.
- **CA-74:** o teste captura a consulta que a API mandou (`pg.Client.prototype.query`), roda `EXPLAIN` com os mesmos valores e procura um índice GiST de `anuncio`. Espera uma única consulta que lê de `anuncio`; se o ticket precisar de mais, ajuste o filtro. Um ensaio em PostGIS descartável, com um índice GiST e 10 mil anúncios, confirmou que o planejador o escolhe em 2 e em 50 km.
- **Mudanças já feitas no suporte existente:** `inserirAnuncio` da API aceita `origemDoPonto`; o do E2E aceita `latitude`, `longitude` e `origemDoPonto`. Os padrões são os de antes.

## Testes existentes que mudam

Nenhum conhecido: sem ponto de partida, as respostas e as telas continuam as de hoje. Fica para o ticket o cenário de raio em `scripts/carga/carga.ts` (RNF-23).

## Suposições que os testes fazem

Quem mudar uma ajusta o teste no mesmo commit.

- Parâmetros `latitude`, `longitude` e `raio`; cookie `ponto_de_partida`, com as coordenadas legíveis no valor.
- Consulta do visitante: `POST /localizacao/cep-de-busca`, que devolve `uf`, `cidade`, `latitude` e `longitude`, e nada mais.
- Distância: campo `distancia`, com `{ forma: 'abaixo_de_2_km' }`, `{ forma: 'quilometros', quilometros }` ou `{ forma: 'centro_da_cidade' }`.
- Códigos: `ponto_fora_do_brasil` (novo), `requisicao_invalida` e `cep_nao_encontrado`.
- Tela: os textos do protótipo aprovado, reunidos em `TEXTO` e nos controles de `apps/web/e2e/suporte/busca.ts`. O CEP é consultado sozinho no oitavo número; Enter só confirma o incompleto. Depois de uma falha, "Perto de mim" passa a "Tentar de novo".

## Sem teste automatizado

- **RNF-23:** `pnpm run carga`, registrado no ticket. **RNF-25 e RNF-26:** gates e revisão.
- **Distância exatamente igual ao raio (CA-64):** não há par de pontos da grade a essa distância exata.
- **Só de tela** (gates): andamento anunciado a leitores de tela; falha de rede na consulta do CEP com "Tentar de novo"; trocar o raio mantém os anúncios até os novos chegarem; raio vazio com tipo escolhido; trocar o ponto de partida mantém o raio; a lista que não carregou mantém o tipo e o raio.

## Lacunas

Nenhuma. As quatro que este plano apontou foram decididas pelo usuário em 2026-12-29 e estão na issue 83:

1. **Texto da distância (CA-71):** maiúscula nas duas formas, "A menos de 2 km" e "A cerca de N km".
2. **Link com raio sem ponto (CA-69, CA-73):** informar o local mantém o raio do link.
3. **Cookie legível, mas recusado pela API (CA-73):** fora da faixa ou do Brasil, vale como nenhum ponto de partida.
4. **Falha de "Perto de mim" com ponto anterior (CA-68):** o anterior continua valendo.
