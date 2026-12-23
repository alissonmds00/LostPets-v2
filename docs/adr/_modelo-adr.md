<!--
MODELO DE ADR. Copie para docs/adr/NNNN-titulo-em-kebab-case.md (numeração sequencial, 4 dígitos).
Use o ADR completo só quando a decisão passar nos três critérios: (1) difícil de reverter, (2) surpreendente para quem não tem o contexto, (3) é um tradeoff real.
As demais decisões ganham uma linha no "Registro leve" de docs/adr/README.md.
Apague estes comentários e as instruções entre <> ao preencher.
-->

# ADR-NNNN: <Decisão em uma frase afirmativa, ex.: "Usar PostgreSQL com bloqueio otimista para reservas">

| Campo | Valor |
|---|---|
| Status | Proposto · **Aceito** · Substituído por [ADR-XXXX](XXXX-...) · Depreciado |
| Data | AAAA-MM-DD |
| Feature | [`docs/specs/<slug>/`](../specs/<slug>/ESTADO.md) |
| Etapa em que surgiu | 01 Descoberta · 05 Implementação · outra |
| Decisores | <quem decidiu> |
| Reversibilidade | Alta · Média · **Baixa**: <o que custaria voltar atrás, em dias ou em risco> |

## Contexto e problema

<Qual problema força a decisão agora? Escreva 3 a 6 frases para alguém que entrou no projeto hoje. Cite o requisito ou CA que a motiva.>

## Forças em jogo

<Os critérios que pesam na escolha, cada um ligado a um requisito real. Corte o que não pesa.>

- **F1:** <ex.: duas pessoas não podem reservar o mesmo armário (CA-04)>
- **F2:** <ex.: equipe pequena, operação simples>
- **F3:** <ex.: latência p95 < 300 ms no fluxo de reserva>

## Opções consideradas

### Opção A: <nome>

<Como funciona, em 2 ou 3 frases.>

- **Prós:** <...>
- **Contras:** <...>
- **Custo e complexidade:** <implementação, operação, aprendizado>
- **Venceria se:** <o cenário em que esta seria a melhor escolha>

### Opção B: <nome>

- **Prós:** <...>
- **Contras:** <...>
- **Custo e complexidade:** <...>
- **Venceria se:** <...>

### Opção C: <não fazer, adiar ou a solução mais simples possível>

<Sempre considere a opção mínima. Ela evita superengenharia e deixa explícito o que a escolhida compra a mais.>

### Comparação

| Força | Opção A | Opção B | Opção C |
|---|---|---|---|
| F1 | ✅ / ⚠️ / ❌ | | |
| F2 | | | |
| F3 | | | |

## Decisão

<A opção escolhida e o motivo decisivo, em 2 a 4 frases. O motivo precisa apontar para as forças acima.>

## Tradeoffs aceitos

<O que perdemos conscientemente ao escolher esta opção. Esta seção é obrigatória: decisão sem tradeoff explícito costuma ser preferência disfarçada.>

- <ex.: abrimos mão de escala horizontal de escrita em troca de consistência simples>

## Consequências

- **Positivas:** <...>
- **Negativas e riscos:** <...> → **mitigação:** <...>
- **O que muda no código ou no processo:** <módulos afetados, convenções novas>

## Gatilhos de revisão

<Sinais objetivos que nos fariam reabrir esta decisão.>

- <ex.: mais de 50 reservas simultâneas por segundo no mesmo recurso>
- <ex.: necessidade de operar em múltiplas regiões>

## Como validar

<Como saberemos que a decisão foi acertada: um teste, uma métrica ou um experimento. Se possível, cite o teste (CA-xx).>

## Para aprender

<Para consolidar o conhecimento de arquitetura. Curto.>

- **Conceito-chave:** <ex.: controle de concorrência otimista × pessimista>
- **Padrão ou princípio relacionado:** <ex.: Unit of Work; teorema CAP no caso particular>
- **Pergunta de entrevista que esta decisão responde:** <ex.: "Como você evitaria reserva duplicada sob concorrência?">
- **Leitura:** <um link de referência confiável>

## Referências

- <spec, issues, benchmarks, documentação oficial>
