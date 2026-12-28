# Endereço por CEP: plano de testes

Fonte: [issue 69](https://github.com/alissonmds00/LostPets-v2/issues/69) (prevalece sobre o `descoberta.md`), [descoberta.md](descoberta.md) e a Política de testes do `CLAUDE.md`. Todos os testes desta feature estão pendentes (`skip` com `pendente: CA-xx`).

## Como rodar

```sh
npx -y pnpm@12.30.1 run test:unit
npx -y pnpm@12.30.1 run test:integration  # precisa de Docker
npx -y pnpm@12.30.1 run test:e2e          # precisa de Docker
```

Para ativar um teste: integração e unitário, apagar a linha `skip('pendente: CA-xx')`; E2E, trocar `test.skip(titulo, pendente(...), corpo)` por `test(titulo, corpo)`. Unitários também trocam o `TODO` pelo `expect`.

## CA → testes

`cep` é `apps/api/test/integration/cep.test.ts`; `publicar` é `publicacao-por-cep.test.ts` e `carga` é `carga-de-ceps.test.ts`, na mesma pasta; `unit` é `apps/api/test/unit/cep.test.ts`; `fluxos` é `apps/web/e2e/publicacao-fluxos.spec.ts`. Nomes abreviados; `(n)` é o número de casos.

| CA | Nível | Arquivo: teste | Casos de borda | Status |
|---|---|---|---|---|
| CA-54 | integração | `cep`: aceita (3); rua e bairro; banco indisponível. `publicar`: publicar (4) e editar (4) pelo CEP; bairro; envio repetido | hífen, espaços; outra cidade, outro ponto, cidade inexistente; sem coordenada na resposta; 503 | pendente |
| CA-54 | E2E | `fluxos`: longe do local, publicar pelo CEP | endereço para conferir; bairro preenchido | pendente |
| CA-54 | unitário | `unit`: normalização (11) | hífen duplo, espaço no meio, ponto, letra | pendente |
| CA-55 | integração | `cep`: 400 (6); 404 (5). `publicar`: publicar (4) e editar (4) recusados; origem sem dados (4) | 7 e 9 dígitos, letras, vazio, ausente, número; cada falha do ViaCEP; 422 e 400 sem gravar | pendente |
| CA-55 | unitário | `unit`: normalização | | pendente |
| CA-56 | integração | `cep`: só o ViaCEP conhece. `publicar`: publicar (2) e editar (2) pela cidade; cidade recusada (2) | ponto junto ignorado; fora da lista; outra UF | pendente |
| CA-56 | E2E | `fluxos`: sem saber o CEP | aviso do centro da cidade | pendente |
| CA-57 | integração | `cep`: sem rua e bairro (4); 2 s sem nova tentativa (RNF-19). `publicar`: publicação segue | fora, lento, inválida, cidade fora da lista; log só com o tipo | pendente |
| CA-58 | integração | `cep`: 401; limite, 429 e momento; simultâneas; variáveis ausentes (3, RNF-18) | N e N+1; por conta; sugestão não conta; última vaga | pendente |
| CA-59 | integração | `cep`: consulta. `publicar`: publicar, editar e recusas | todas as tabelas menos a de CEPs, logs, auditoria e respostas; com e sem hífen | pendente |
| CA-60 | integração | `publicar`: origem por caminho (3); sem trocar o local (3); origem sem dados (4). `carga`: anúncios antigos; exemplos; banco recusa (2) | público não vê a origem; `NULL` e valor desconhecido | pendente |
| CA-60 | E2E | `fluxos`: longe do local | Conferir diz "pelo CEP" | pendente |
| CA-61 | integração | `cep`: sugestão (4); ponto fora dos logs; 400 (4); 401; 503. `publicar`: cidade diferente da sugerida | divisa; arredondamento muda o CEP mais próximo | pendente |
| CA-61 | E2E | `fluxos`: cidade preenchida e trocada | aviso sem bloqueio | pendente |
| CA-62 | E2E | `fluxos`: longe do local ("Não estou perto"); sem saber o CEP (permissão negada) | | pendente |
| CA-63 | integração | `carga`: rodar de novo; CEP repetido; arquivo versionado. `publicar`: Noronha | tabela já cheia | pendente |
| CA-63 | unitário | `unit`: mediana (5) | par e ímpar; níveis 5 e 6; CEP sem nível de 1 a 4; 3 casas | pendente |

## Fluxos críticos E2E (3 de no máximo 5)

1. Responder "Não estou perto", informar o CEP, conferir e publicar (CA-54, CA-60, CA-62).
2. Ter a permissão negada, escolher "Não sei o CEP", ver o aviso do centro da cidade e publicar (CA-56, CA-62).
3. Usar a localização do aparelho, ver a cidade preenchida, trocá-la e publicar com o aviso (CA-61).

Ficam no arquivo da publicação para reaproveitar os passos dela, e rodam em 390 e 1440 px.

## Casos de borda do backend por operação

### Consultar CEP

- [ ] Com e sem hífen e espaços (CA-54)
- [ ] 7 e 9 dígitos, letras, vazio, ausente: 400 sem ViaCEP (CA-55)
- [ ] ViaCEP respondendo; fora, lento, inválido, cidade fora da lista (CA-54, CA-57)
- [ ] Só o ViaCEP conhece; ninguém conhece (CA-56, CA-55)
- [ ] Sem sessão; no limite e um a mais; simultâneas; por conta; volta a aceitar (CA-58)
- [ ] Banco indisponível: 503 (CA-54)
- [ ] CEP fora dos logs, do banco e da auditoria (CA-59)

### Sugerir cidade

- [ ] No ponto de um CEP; dos dois lados da divisa; arredondado antes da busca (CA-61)
- [ ] Fora do Brasil, fora da faixa, ausente: 400; sem sessão: 401; banco fora: 503 (CA-61)

### Publicar e editar

- [ ] Origem `cep`: o que vier junto é ignorado; fora da tabela 422; inválido 400 (CA-54, CA-55)
- [ ] Origem `cidade`: ponto ignorado; fora da lista e de outra UF: 400 (CA-56)
- [ ] Origem ausente ou desconhecida; `cep` sem CEP; `aparelho` sem ponto (CA-55, CA-60)
- [ ] Origem `aparelho` com outra cidade (CA-61)
- [ ] Noronha (CA-63); envio repetido (CA-54); edição sem local mantém (CA-60)

### Migração e carga

- [ ] Anúncios antigos e exemplos com `aparelho` (CA-60)
- [ ] Duas cargas, tabela cheia, CEP repetido (CA-63)

Sessão, aceite, outro site, fotos e falhas do armazenamento ao publicar já são da `publicar-pet`. Listas, paginação, datas e fusos não mudam.

## Harness

O pronto está em `apps/api/test/suporte/cep.ts`; o resto chama `aImplementar`, e o primeiro ticket que precisar completa.

1. **ViaCEP falso (integração):** um `node:http` em porta livre, apontado por `VIACEP_URL` na configuração de `criarAmbiente`. `viaCep.usar(modo)` escolhe `responde`, `fora` (corta a conexão), `lento` (não responde), `resposta-invalida` ou `cidade-fora-da-lista`; `viaCep.chamadas()` conta os pedidos. Em `responde`, conhece os CEPs de `CEPS` (com `ENDERECO_DO_VIACEP`) e `CEP_SO_DO_VIACEP`; o resto é inexistente, no formato que o ticket da consulta conferir no ViaCEP real. O modo volta a `responde` a cada cenário.
2. **Tabela pequena:** `CEPS` e `CENTROS`, em `suporte/cep.ts`, carregados pelo próprio comando de carga em `banco-descartavel.ts`, depois das migrations. `limparBanco` não a esvazia.
3. **Limite:** `limiteDeConsultas` entra em `OpcoesDoCenario`, na chave de `obterCenario` e em `criarAmbiente`. O padrão dos testes é 30 em 10 minutos. O relógio do limite é o da API, que `adiantarRelogio` controla.
4. **Carga (`carga.test.ts`):** banco próprio, para a tabela inteira não vazar para os outros testes.
5. **Migração:** aplicar em um banco vazio uma cópia de `drizzle/` com o `_journal.json` cortado em `0008`, gravar um anúncio e aplicar o resto.
6. **E2E:** o ViaCEP falso vira um serviço do `compose.e2e.yaml` (ou mais uma porta do `proxy.ts`), só com o modo `responde`, e a carga do ambiente recebe um arquivo com a mesma tabela pequena, em vez do versionado.
7. **Variáveis novas:** `VIACEP_URL`, `CEP_LIMITE` e `CEP_PERIODO_EM_MINUTOS` em `ambiente.ts`, `compose.yaml`, `compose.e2e.yaml`, `.env.example` e `scripts/carga/carga.ts`.

`apps/api/test/suporte/identidade.ts` já ganhou `Aparelho.enviarJson`.

## Testes existentes que mudam

Continuam verdes até a implementação; o ticket que mudar o comportamento os ajusta no mesmo commit.

| Onde | O que muda |
|---|---|
| `publicacao-fluxos.spec.ts`: "CA-43 com a localização negada…" | CA-62 substitui o bloqueio. "Não estou perto" deixa de mostrar "Para publicar, é preciso estar perto" e passa a mostrar o campo do CEP e "Não sei o CEP"; a permissão negada mantém "A localização está bloqueada" e "Tentar de novo" e oferece o mesmo caminho. Caem as asserções de que não há como avançar. Nome novo: `CA-43 CA-62 …` |
| `publicacao-fluxos.spec.ts`: fluxos 1 e 4 (`preencherAteConferir`) | a cidade passa a vir preenchida (CA-61): esperar a sugestão antes de escolher, para ela não sobrescrever a escolha |
| `publicacao-fluxos.spec.ts`: fluxo 3 (CA-47) | "Obtida deste aparelho" passa a dizer "perto de você" (CA-60) |
| `suporte/publicacao.ts` | `novosDados` passa a mandar `origem: 'aparelho'`; `edicaoDe` tira `origemDoPonto` do que reenvia |
| `publicacao-localizacao-e-contato.test.ts` (CA-42, CA-43, CA-46) | `ACEITOS`, `RECUSADOS` e `OUTRO_PONTO_EXATO` ganham `origem: 'aparelho'`; sem isso os recusados passariam pelo motivo errado. Os casos do CA-43 continuam: com origem `aparelho`, a API segue recusando margem acima de 2 km e ponto fora do Brasil |
| `edicao.test.ts`: troca de localização | idem, no objeto escrito à mão |
| `suporte/ambiente.ts`, `e2e/suporte/sistema.ts`, `scripts/carga/carga.ts` | o `INSERT` do anúncio passa a gravar `origem_do_ponto` |

A mensagem de `regras.ts` ("Ela só pode ser obtida perto do local") também muda; nenhum teste a lê.

## Suposições que os testes fazem

Quem mudar uma ajusta o teste no mesmo commit.

- Caminhos: `POST /localizacao/cep` (do registro leve) e `POST /localizacao/cidade`.
- Envio: `localizacao: { origem, cep }` ou `{ origem, latitude, longitude, margemEmMetros }`; `uf` e `cidade` continuam no topo. A sugestão recebe `{ latitude, longitude }`.
- Saída: a consulta devolve `uf`, `cidade`, `origem`, `rua` e `bairro`; o 429, `proximaConsulta`; o próprio anúncio, `origemDoPonto`.
- Códigos: `cep_nao_encontrado`, `cep_fora_da_tabela` e `limite_de_consultas`.
- Banco: coluna `origem_do_ponto` e tabela de CEPs `cep`. A falha do ViaCEP gera um log que cita "viacep".
- CEP fora da tabela com resposta inválida ou cidade fora da lista no ViaCEP: 404, como "indisponível".
- Normalização: o hífen só vale uma vez, depois do quinto dígito. Mediana com quantidade par: média dos dois do meio.
- Amostra do arquivo versionado: `01001000`, `40020460` (o `40020000` não está no CNEFE) e `53990000`.
- Tela: "CEP do lugar", "Não sei o CEP", "Trocar o CEP", "Rua, bairro, Cidade–UF", "O ponto do anúncio ficará no centro de Cidade", "pelo CEP", "perto de você", "não parece combinar"; a consulta dispara ao completar os 8 dígitos.

## Sem teste automatizado

- **RNF-20:** medição local registrada no ticket. **RNF-21 e RNF-22:** gates e revisão.
- **Validação dos dados** (erro mediano abaixo de 1 km em 30 CEPs): comparação manual no ticket da importação.
- **Só de tela** (gates): margem acima de 2 km e localização indisponível oferecendo o CEP (CA-62); sugestão que falha deixa a cidade vazia (CA-61); CEP inválido, não encontrado, no limite e falha de rede; CEP recusado ao publicar volta a Onde e quando; anúncio ao leitor de tela; "Trocar a localização" na edição (CA-60); recarga (CA-52).

## Lacunas resolvidas

Respondidas pelo usuário em 2026-12-26 e registradas na spec (issue 69), cada uma com um teste pendente:

1. **Edição sem localização nova:** a UF e a cidade enviadas são ignoradas; só "Trocar a localização" muda a cidade (`publicacao-por-cep.test.ts`, "CA-60 editar sem trocar o local ignora outra UF e cidade").
2. **O que conta no limite:** toda consulta com formato válido conta, inclusive a que dá 404; a que dá 400 não conta (`cep.test.ts`, "CA-58 consulta com formato inválido não conta").
3. **Sessão sem aceite dos termos:** consultar CEP e sugerir cidade respondem 403, sem chamar o ViaCEP (`cep.test.ts`, "CA-58 CA-61 sem o aceite atual").
