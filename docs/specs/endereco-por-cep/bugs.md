# Bugs e pendências: Endereço por CEP

Achados do code review da etapa 05. Caminhos a partir de `apps/`; "formulário" é `web/src/publicacao/componentes/formulario-de-publicacao.tsx`.

| ID | Severidade | Status | Descrição |
|---|---|---|---|
| BUG-01 | média | corrigido (97a4b55) | CA-60: na edição sem "Trocar a localização", Estado e Cidade ficam editáveis, e a API os ignora ao salvar, sem avisar. |
| BUG-02 | média | corrigido (cf6fc50) | CA-60: "Manter a localização atual" devolve o bairro do anúncio e apaga o que foi corrigido antes de "Trocar a localização". |
| BUG-03 | média | corrigido (ad20a45) | CA-61: obter a localização de novo, também depois de recarregar, substitui a cidade escolhida, ou a esvazia se a sugestão falhar. |
| BUG-04 | média | corrigido (a198c1c) | CA-58: sessão vencida ou falta de aceite (401 ou 403) na consulta de CEP aparece como falha de rede. |
| BUG-05 | baixa | corrigido (2b417c7) | CA-57: CEP geral de cidade, sem rua nem bairro e sem falha, mostra "Não conseguimos a rua e o bairro agora". |
| BUG-06 | baixa | corrigido (d621162) | Documentos: a exceção das guardas de `identidade` em `localizacao` não estava registrada, e o `DESIGN.md` não descrevia o CEP e proibia prometer publicação por ele. |
| BUG-07 | baixa | aberto (adiado) | CA-56: cidade sem centro (Boa Esperança do Norte, MT) não publica por cidade; a saída é o CEP ou o aparelho. |
| BUG-08 | baixa | aberto (adiado) | CA-60: na edição sem trocar a localização, UF ou cidade inválidas ainda recebem 400, embora a spec diga que são ignoradas; o teste do CA-47 exige o 400. Depois do BUG-01, a tela não tem onde corrigir a cidade de um anúncio nesse estado sem trocar a localização. |
| BUG-09 | baixa | aberto (adiado) | CA-61: a cidade sugerida usa a distância em graus, que no sul distorce até 20% e pode errar perto de divisas (`api/src/localizacao/cep.ts`). |
| BUG-10 | baixa | aberto (adiado) | CA-55: o CEP recusado ao publicar volta com o campo vazio; o protótipo o mostra preenchido. |
| BUG-11 | baixa | aberto (adiado) | O título "Endereço do CEP" (`web/src/publicacao/componentes/cep-do-lugar.tsx`) usa "endereço", termo em "Avoid" no `GLOSSARY.md`. |
| BUG-12 | baixa | corrigido (3b3a13e) | CA-56: "Não sei o CEP" mostra o aviso "centro de cidade escolhida" antes de haver cidade. |
| BUG-13 | baixa | corrigido (b651c5c) | CA-61: depois de recarregar, a cidade sugerida (nunca escolhida) conta como escolha e fica, mesmo com o ponto em outra cidade. |
| BUG-14 | baixa | corrigido (1cdb109) | CA-61: sessão vencida na sugestão de cidade aparece como falha de sugestão, sem caminho para Entrar. |
| BUG-15 | baixa | corrigido (8949d76) | CA-61: depois de recarregar, a cidade que veio do CEP conta como escolha e fica ao usar o aparelho, mesmo com o ponto em outra cidade. |

## Achados da etapa 06 (G8)

Evidências em `qa/`. Vistos em 390 e 1440 px, SHA `4f55e0d`.

### BUG-12 (baixa, ticket 75)

- Passos: Publicar, Onde e quando, "Não estou perto", "Não sei o CEP".
- Esperado: sem aviso até escolher a cidade, como na captura `prototipo/sem-cep-*.png` (ou um texto sem a lacuna).
- Obtido: "O ponto do anúncio ficará no centro de cidade escolhida" (frase errada), já antes de escolher o estado; também anunciado ao leitor de tela.
- Evidência: `qa/BUG-12-sem-cep-390.png`, `qa/BUG-12-sem-cep-1440.png`.

### BUG-13 (baixa, ticket 77)

- Passos: "Sim, estou perto", obter a localização em Salvador (cidade sugerida, sem tocar nela), preencher o bairro, recarregar, obter a localização em Recife.
- Esperado: a cidade passa a ser a nova sugestão (Recife), pois a pessoa não escolheu nenhuma.
- Obtido: fica Salvador, com "Esta cidade não parece combinar com a localização"; "Continuar" publica assim.
- Evidência: `qa/BUG-13-recarga-cidade-390.png`.

### BUG-14 (baixa, ticket 77)

- Passos: abrir Onde e quando, encerrar a sessão (apagada no banco), "Sim, estou perto", "Usar a minha localização".
- Esperado: como na consulta de CEP (BUG-04), "A sua sessão terminou" com "Entrar de novo".
- Obtido: "Não conseguimos sugerir a cidade. Escolha o estado e a cidade na lista."; a pessoa segue preenchendo sem saber da sessão. Falta de aceite segue o mesmo caminho no código (`web/src/publicacao/servicos/cep.ts`, `sugerirCidade`), não exercitado.
- Evidência: `qa/BUG-14-sessao-vencida-390.png`.

### BUG-15 (baixa, ticket 77)

- Passos: "Não estou perto", informar o CEP `40020460` (Salvador), recarregar, "Sim, estou perto", obter a localização em Recife. Visto em 390 e 1440 px, SHA `1cdb109`.
- Esperado: a cidade passa a ser a sugerida (Recife), como acontece no mesmo caminho sem recarregar; a pessoa não escolheu cidade na lista (CA-61).
- Obtido: ficam Salvador e o bairro do CEP ("Centro"), com "Esta cidade não parece combinar com a localização"; dá para corrigir à mão.
- A parte "cidade sugerida, Não estou perto e recarga" não se reproduz, em nenhuma das duas ordens.
- Evidência: `qa/BUG-15-cep-recarga-390.png`.
