# Bugs: busca por raio

Sobras do code review da etapa 05 e achados da implementação. Nenhum impede os gates.

| ID | Gravidade | Descrição |
|---|---|---|
| BUG-01 | baixa | Depois de trocar o ponto de partida, o voltar do navegador pode mostrar a lista e as distâncias do ponto anterior (CA-73). Atualizar também aí atrasou "Perto de mim" e quebrou o fluxo 1. |
| BUG-02 | baixa | Se a conferência do ponto ficar presa, a Server Action segura a fila do Next: "Tentar de novo" e o CEP esperam. Resolver pede `fetch` com `AbortSignal` (marcado com `shortcut:` no código). |
| BUG-03 | baixa | Tela de falha da API cita o ponto do cookie mesmo que ele fosse recusado (só com cookie adulterado). Sugestão: não mexer. |
| BUG-04 | baixa | `apps/web/e2e/suporte/autenticacao.ts` fixa `http://localhost:3001`; o E2E não roda em outras portas sem ajuste. |
| BUG-05 | baixa | Teste: no fluxo 1 há uma corrida antes do "Ver mais" (as asserções passam com a lista antiga). |
| BUG-06 | baixa | Teste: a suíte de integração tem estouros de 30 s sob carga (CA-60, CA-40, CA-18, CA-44); passam isolados. Na etapa 06 (`9a0acde`): CA-60 e dois CA-44, verdes na reexecução. |

## Smells do review não tratados

Frase "a até N km de X" montada em dois lugares; `tipo, raio, ponto, cursor` passados soltos; `local-da-busca.tsx` grande demais (o campo de CEP é o corte natural); `anuncios` importa peças neutras de `publicacao/`; `data-foco` por string; `indice` ausente em `scripts/carga/carga.ts` significa "cenário de raio"; `RAIOS` em `rotulos.ts` repete `raioSchema`.
