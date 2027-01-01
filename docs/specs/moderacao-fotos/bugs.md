# Sobras da implementação e do code-review: moderação de fotos

Nenhum bug aberto contra a spec. Ficam registrados, sem correção:

## Comportamento

- Logo depois de o Redis voltar, a API ainda não reconectou e publica sem criar a tarefa. A reconciliação recupera em até 5 minutos (dentro do CA-99).
- `GET /conta/anuncios/{id}` responde 500 para anúncio sem linha de contato. Só visto com dado inserido por SQL.
- Recarregar a tela de espera depois de editar mostra o texto de quem publicou.
- Anúncio Em análise sem `em_analise_desde` (o banco permite) conta a espera na fila desde `publicado_em`.

## Testes

- Instáveis com a máquina carregada: CA-45 (armazenamento sem responder), CA-60 (`carga-de-ceps`, 2 vezes). O E2E "CA-96 foto retida" foi corrigido depois da etapa 06: um GET em voo da conta anterior renovava o cookie por cima do da nova; o teste agora sai da página antes de trocar de conta (10 de 10).
- `popularVolume` (`test/suporte/busca.ts`) insere fotos sem `verificacao`.
- Sem E2E permanente: "Ver mais", falhas da fila, decisão recusada ou sem confirmação.
- Não conferido com leitor de tela real.

## Cheiros apontados no code-review

- Os quatro resultados da verificação repetidos em `anuncios/esquema.ts`, `contracts/moderacao.ts` e `moderacao/openai.ts`.
- `gravarLiberacao` e `gravarSuspensao` dependem de `travarParaDecidir` só por comentário.
- `Verificacao` nomeia a classe do worker, o tipo do resultado e um alias em `item-da-fila.tsx`.
- `item-da-fila.tsx` passa `especie="outro"` a `FotoCobrivel`: a foto que falha ao carregar pode mostrar o substituto errado.
