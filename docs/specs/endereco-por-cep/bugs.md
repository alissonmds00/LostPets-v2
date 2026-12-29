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
