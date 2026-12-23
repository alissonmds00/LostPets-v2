# Molde 02 — Especificação (`to-spec`)

| | |
|---|---|
| **Como invocar** | Na **mesma sessão** do Molde 01, digite `/to-spec` e cole o prompt abaixo como argumento. |
| **Sessão** | Continua a Sessão A. Não use `/clear` nem `/compact` entre 01 e 02: o `to-spec` sintetiza a spec a partir do entendimento que está no contexto, sem reentrevistar. |
| **Modelo · esforço** | Mantenha `opus` e baixe para `/effort medium`. |
| **Por quê** | A spec registra o que já foi decidido; não há muito a raciocinar. Mantenha o mesmo modelo porque o cache de prompt é por modelo: trocar para sonnet aqui faria a conversa inteira ser reprocessada sem cache. |
| **Subagents** | Nenhum. |
| **Quando compactar** | Não compacte. Se `/context` passar de ~70%, confirme que `descoberta.md` está completo e use a instrução de emergência do Molde 01. |
| **Entradas** | O contexto da sessão, `{{dir_feature}}/descoberta.md` e `docs/adr/`. |
| **Saídas** | A spec (no tracker configurado pelo `setup-matt-pocock-skills`), `ESTADO.md` atualizado. |

## Variáveis

| Variável | O que preencher |
|---|---|
| `{{nome_da_feature}}` | Igual ao Molde 01 |
| `{{dir_feature}}` | Igual ao Molde 01 |

## Prompt

```text
Gere a spec de {{nome_da_feature}} a partir do entendimento desta conversa e de {{dir_feature}}/descoberta.md, sem reentrevistar. Só me pergunte algo se encontrar uma contradição entre a conversa e os arquivos.

A spec precisa:
- Dar a cada critério de aceite um ID estável (CA-01, CA-02, ...) e ligar cada requisito aos seus CAs. Motivo: tickets, testes e o gate de rastreabilidade referenciam esses IDs por busca textual.
- Descrever comportamento observável (entradas, saídas, erros, estados), não implementação. O "como" fica nos tickets e no código.
- Listar os casos de borda do backend por operação ou endpoint, cada um ligado a um CA.
- Se houver frontend, listar as telas e, para cada uma, os estados vazio, carregando, erro e sucesso.
- Referenciar os ADRs pelo caminho em vez de repetir o conteúdo deles.
- Ter uma seção explícita "Fora do escopo".

Depois de publicar:
1. Releia a spec contra o descoberta.md e me aponte, em até 5 linhas, qualquer requisito, CA ou caso de borda que tenha sumido ou mudado de sentido.
2. Atualize {{dir_feature}}/ESTADO.md: caminho da spec e etapa 02 concluída.
3. Não limpe nem compacte a sessão: as etapas 03 e 04 usam este contexto.
```

> ⚑ **DECISÃO PADRÃO (D2): tracker local em markdown.** Ao configurar o `setup-matt-pocock-skills`, escolha o tracker local. A spec e os tickets viram arquivos no repositório (os tickets ficam em `.scratch/<slug>/issues/`). **Motivo:** funciona offline, permite passar caminhos de arquivo para os subagents (mais barato do que buscar issues por API) e não depende de limites de taxa do GitHub. **Alternativa não escolhida:** GitHub Issues ou Linear. Têm links nativos de bloqueio, visibilidade para o time e fechamento automático no merge, mas cada leitura passa por API ou CLI. Se você escolher essa alternativa, preencha `{{caminho_do_spec}}` e `{{dir_tickets}}` com números de issue nos moldes seguintes.
