# ADR-0005: Integrar módulos por chamada direta em um só sentido e fila com reconciliação

| Campo | Valor |
|---|---|
| Status | **Aceito** |
| Data | 2026-12-23 |
| Feature | Concepção do produto ([`docs/produto/descoberta.md`](../produto/descoberta.md)) |
| Etapa em que surgiu | 01 Descoberta |
| Decisores | Alisson |
| Reversibilidade | Média: trocar a fila é barato; mudar o modelo de comunicação toca em todos os módulos |

## Contexto e problema

Publicar um anúncio dispara trabalho em outros módulos: verificar as fotos, avisar quem tem alerta na região, registrar auditoria. Parte disso precisa ser imediata e parte pode esperar. As tarefas ficam no Redis, com BullMQ, e os dados ficam no PostgreSQL. Não existe transação única entre os dois: se o processo cair entre gravar o anúncio e criar a tarefa, o anúncio fica preso em "Em análise" ou ninguém é avisado.

## Forças em jogo

- **F1:** nenhum anúncio pode ficar esquecido por perda de tarefa.
- **F2:** o fluxo entre módulos deve ser fácil de seguir e sem dependência circular.
- **F3:** operação simples em um único servidor.
- **F4:** a auditoria não pode falhar em silêncio.

## Opções consideradas

### Opção A: chamada direta em um só sentido, fila no BullMQ e reconciliação

Cada módulo chama apenas os de níveis abaixo. No sentido contrário, cria uma tarefa na fila. Uma rotina periódica procura no PostgreSQL trabalho pendente sem conclusão e recria a tarefa.

- **Prós:** fluxo explícito; recupera qualquer perda; a fila pode ser até apagada sem prejuízo permanente.
- **Contras:** atraso de alguns minutos quando há perda; cada tarefa precisa suportar repetição.
- **Custo e complexidade:** baixo, com um Redis a mais para operar.
- **Venceria se:** minutos de atraso, em caso raro, forem aceitáveis.

### Opção B: eventos com outbox

- **Prós:** módulos desacoplados; entrega garantida e rápida.
- **Contras:** mais uma tabela e um processo de cópia; o fluxo fica menos visível.
- **Custo e complexidade:** médio.
- **Venceria se:** muitos módulos reagissem ao mesmo fato ou se segundos importassem.

### Opção C: fila dentro do PostgreSQL (pg-boss)

- **Prós:** dispensa o Redis; a tarefa nasce na mesma transação do anúncio.
- **Contras:** mais carga no banco; menos adotada que o BullMQ.
- **Custo e complexidade:** o menor em operação.
- **Venceria se:** ter um serviço a menos pesasse mais que a experiência com BullMQ e Redis.

### Comparação

| Força | A: direta + BullMQ | B: outbox | C: pg-boss |
|---|---|---|---|
| F1 nada esquecido | ✅ com atraso | ✅ | ✅ |
| F2 fluxo claro | ✅ | ⚠️ | ✅ |
| F3 operação | ⚠️ Redis | ⚠️ | ✅ |
| F4 auditoria | ✅ | ✅ | ✅ |

## Decisão

Opção A. O estado no PostgreSQL é a verdade, e a fila só acelera o trabalho (F1). A auditoria não passa pela fila: é gravada por chamada direta, na mesma transação da ação (F4).

| Nível | Módulos |
|---|---|
| 4 | `contato`, `moderacao` |
| 3 | `alertas` |
| 2 | `anuncios` |
| 1 | `identidade` |
| 0 | `localizacao`, `auditoria` |

## Tradeoffs aceitos

- Operamos um Redis que a opção C dispensaria.
- Uma tarefa perdida só é retomada na próxima rodada da reconciliação.

## Consequências

- **Positivas:** a queda do Redis não impede enviar nem consultar anúncios; os novos esperam em "Em análise".
- **Negativas e riscos:** tarefa repetida pode avisar duas vezes → **mitigação:** cada aviso tem chave única por alerta e anúncio.
- **Negativas e riscos:** o Redis pode descartar chaves por falta de memória → **mitigação:** `maxmemory-policy noeviction` e persistência AOF, como pede a documentação.
- **O que muda no código ou no processo:** o lint reprova importação de um nível acima; as tarefas carregam só identificadores, sem dado pessoal.

## Gatilhos de revisão

- Reconciliação recriando mais de 1% das tarefas.
- Mais de três módulos reagindo ao mesmo acontecimento.
- Falta de memória no servidor por causa do Redis: avaliar o backend PostgreSQL do próprio BullMQ.

## Como validar

Teste de integração: gravar um anúncio com a fila indisponível, rodar a reconciliação e verificar que a tarefa é criada e processada uma única vez.

## Para aprender

- **Conceito-chave:** problema da escrita dupla (dual write) entre dois armazenamentos.
- **Padrão ou princípio relacionado:** reconciliação, transactional outbox, idempotência e arquitetura em camadas acíclica.
- **Pergunta de entrevista que esta decisão responde:** "O que acontece se o banco confirmar a gravação e a fila falhar?"
- **Leitura:** [BullMQ em produção](https://docs.bullmq.io/guide/going-to-production).

## Referências

- [Backend PostgreSQL do BullMQ](https://docs.bullmq.io/guide/postgresql)
- [pg-boss: tarefa na mesma transação](https://github.com/timgit/pg-boss/blob/master/docs/api/adapters.md)
