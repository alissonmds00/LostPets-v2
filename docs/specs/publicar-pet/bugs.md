# Bugs e pendências: Publicação de anúncio

Achados do code review da etapa 05 e dos relatórios dos tickets. Caminhos a partir de `apps/`; "formulário" é `web/src/publicacao/componentes/formulario-de-publicacao.tsx`.

| ID | Severidade | Status | Descrição |
|---|---|---|---|
| BUG-01 | alta | verificado (570a1b5) | CA-37: "Publicar" e "Salvar" ficam mudos. Adicionar foto ou obter o ponto grava o erro do campo como `undefined`, e o envio conta as chaves. Cenário: Conferir, "Alterar as fotos", adicionar foto, "voltar" do navegador, Publicar: nada acontece e nenhum erro aparece. |
| BUG-02 | alta | verificado (e47a52f) | CA-38 e CA-51: `falta_aceite` no envio cai em "A falha é nossa", ao publicar e ao editar, e "Tentar de novo" nunca funciona. Deveria levar aos termos e voltar. |
| BUG-03 | alta | verificado (80be0db) | CA-41 e CA-53: depois de um envio sem resposta que foi gravado, mudar os dados e publicar devolve o anúncio antigo, a tela diz "Anúncio publicado" e apaga o rascunho. O que mudou, ou o outro pet, se perde. |
| BUG-04 | média | verificado (dc7bdb9) | CA-39: "hoje" é o dia em que a página abriu. Com a aba aberta de um dia para o outro, a data de hoje é recusada com um texto de edição ("O anúncio foi publicado em…"). |
| BUG-05 | média | verificado (a049b19) | CA-43: em "Obter de novo", se a localização falhar, o ponto anterior continua valendo e a tela deixa publicar, embora diga que não dá. |
| BUG-06 | baixa | verificado (9355747) | CA-47: foto ainda em preparo fica fora do envio, sem aviso, se a pessoa for logo a Conferir e salvar. |
| BUG-07 | baixa | verificado (c59d96f) | CA-52: "A página foi recarregada" aparece também ao voltar da lista ou de Entrar. |
| BUG-08 | baixa | verificado (5cc5640) | "Voltar" do navegador depois de publicar abre Conferir vazio, com a faixa "Perdido". |
| BUG-09 | baixa | verificado (76c5803) | CA-39: se a API recusar só a cidade, o foco pode não chegar ao campo, porque a lista está recarregando. |
| BUG-10 | média | corrigido (167977c) | RNF-13: a tela fixa "5 anúncios em 30 dias" e os 3 MB da foto. Com outros valores no `.env`, o texto mente e a tela recusa foto que a API aceitaria. |
| BUG-11 | média | corrigido (ede83ec) | CA-43: a folga de 10 km deixa fora ilhas do litoral do Maranhão, a até 17 km do contorno; a spec pede as ilhas habitadas. |
| BUG-12 | baixa | corrigido (18ff698) | CA-46: número colado da agenda com caracteres invisíveis de direção, espaço especial ou travessão é recusado, embora pareça certo. |
| BUG-13 | baixa | bloqueado: CA-19 corrigido (3147c5b); CA-44 não reproduzido | Dois testes de integração falham às vezes por tempo: "CA-44 as fotos ficam na ordem escolhida" (o download do próprio teste no LocalStack trava) e "CA-19 falha 503 é registrada…" (o prazo do cliente vence o do banco). |
| BUG-14 | baixa | corrigido (f5f4e9e) | Duplicações: rótulos e características do anúncio em `dados-do-anuncio.tsx` e `tela-detalhe.tsx`; rótulo, ajuda e borda de campo em `cabeca-do-campo.tsx`, `estilos.ts` e `identidade/componentes/campo.tsx`; 1200 px na API e na web. |
| BUG-15 | baixa | corrigido (41b39a6) | `web/src/publicacao/servicos/do-aparelho.ts` desliga a checagem de tipos com `as unknown as`, sobra da versão simulada. |
| BUG-16 | baixa | corrigido (411bee5) | Documentos: `DESIGN.md` ainda limita o nome do cabeçalho a 9rem; o ADR-0001 diz que o anúncio registra a origem do ponto, e nada registra que isso ficou para `endereco-por-cep`. |
| BUG-17 | baixa | aberto (adiado) | O formulário tem mais de 770 linhas e reúne navegação, fotos, localização, envio, passos e recados. Dividir antes da próxima mudança grande nele. |
| BUG-18 | baixa | aberto (adiado) | Estrutura: cada recusa com dados pede uma subclasse em `recusa.ts` e um `instanceof` no filtro; seis parâmetros posicionais em `editar.ts`; `proprio-anuncio.consulta.ts` repete a projeção do detalhe. |
| BUG-19 | baixa | aberto (adiado) | "Dono" no lugar de Anunciante no banco, na spec e em testes; "município" no lugar de Cidade em `municipios.ts`. A migration não pode ser editada. |
| BUG-20 | baixa | aberto (adiado) | No web, `anuncios` e `publicacao` importam um do outro. O lint de fronteiras cobre só a API. |
| BUG-21 | baixa | aberto (adiado) | Nenhuma tela credita o IBGE como fonte das cidades, e a citação pedida por ele não foi confirmada. Resolver antes de abrir ao público. |
| BUG-22 | baixa | corrigido (fecho da etapa 05) | `CLAUDE.md` e `README.md` ainda diziam que não há publicação. |
| BUG-23 | alta | verificado (b7898d8) | CA-37: um anúncio com título ou bairro comprido e sem espaços alarga a lista pública inteira no celular. |
| BUG-24 | baixa | verificado (ab94eb3) | RNF-15: o foco vai para o começo da página quando o controle usado some da tela. |
| BUG-25 | baixa | verificado (372749e) | Em 320 px, o contador das fotos ("1 de 5") quebra em três linhas. |
| BUG-26 | baixa | aberto | RNF-15: com só arquivos inválidos ocupando todas as vagas de foto, e nenhuma foto antes, o foco ainda vai para o começo da página (sobra do BUG-24). |

## BUG-13: o que ficou do CA-44

O download travado não se repetiu: 16 execuções do teste, nos dois arquivos e na suíte inteira; 600 rodadas de cinco downloads simultâneos, cada uma com um cliente novo; e 1.500 rodadas do cenário inteiro (publicar cinco fotos e baixá-las). Nada passou de 1,5 s, e o teste não mudou. Suspeita, sem evidência: uma conexão perdida no repasse de porta do Docker, já que o download do teste não tem prazo próprio. Se voltar, o primeiro passo é registrar se parou nos cabeçalhos ou no corpo.

O CA-14 "consulta acima de 3 s é interrompida" tem a mesma exposição ao relógio da VM que o CA-19 tinha: o prazo precisa vencer nos cerca de 0,2 s do recuo, a cada 30 s. Não foi visto falhar.

## BUG-23: dado longo sem espaço alarga a lista

- **Passos:** publicar com bairro ou título (até 80) sem espaços, como "Bairrocomnomemuitolongosemespacoalgum"; abrir `/` em 390 ou 320 px.
- **Esperado:** o texto quebra dentro do cartaz, como no detalhe e em Conferir.
- **Obtido:** todos os cartazes passam a 549 px; a página rola para os lados (159 px em 390, 229 px em 320), e o tempo decorrido e parte das fotos saem da tela, para qualquer visitante. Em 1440 px não ocorre.
- **Viewport:** 390 e 320.
- **Evidência:** `qa/bug23-lista-estouro-390.png`.
- **Ticket provável:** publicação (primeiro texto de usuário na lista); título e local em `web/src/anuncios/componentes/cartao-anuncio.tsx` não quebram palavra.

## BUG-24: foco perdido quando o controle some

- **Passos, só pelo teclado:** (a) em Fotos, completar a 5ª foto por "Escolher fotos"; (b) na edição, em Onde e quando, Enter em "Trocar a localização" ou em "Manter a localização atual"; (c) Enter em "Obter de novo" com a localização falhando; (d) "Tentar de novo" em "As cidades não carregaram", com a lista chegando.
- **Esperado:** o foco vai para o que apareceu no lugar (a pergunta, o recado, o campo da cidade, a lista de fotos).
- **Obtido:** o foco vai para o `body`; o leitor de tela não diz o que mudou.
- **Viewport:** 390 e 1440 (o item d foi observado com clique).
- **Evidência:** `qa/bug24-foco-perdido-1440.png`.
- **Ticket provável:** publicação e edição (`formulario-de-publicacao.tsx`, `localizacao-do-aparelho.tsx`, `escolha-da-cidade.tsx`, `escolha-das-fotos.tsx`).

## BUG-25: contador das fotos em 320 px

- **Passos:** em 320 px, abrir o detalhe ou Conferir de um anúncio com mais de uma foto.
- **Esperado:** "1 de 5" em uma linha.
- **Obtido:** "1", "de" e "5" empilhados entre "Anterior" e "Próxima".
- **Viewport:** 320.
- **Evidência:** `qa/bug25-1de5-320.png`.
- **Ticket provável:** `web/src/anuncios/componentes/galeria.tsx`, sem mudança nesta branch (vem da `listagem-publica`).
- **Revalidação (`5fa8996`):** reaberto. Em 320 px o contador fica em uma linha, mas em Conferir, em 360 px, o botão "Próxima" passa 7 px da borda do cartaz (em 375 não ocorre): com o contador sem quebra, os três não cabem, e a folga menor dos botões só vale abaixo de 360. No detalhe está certo.
- **Revalidação (`372749e`):** verificado. 54 medições (Conferir ao publicar e ao editar e detalhe; 2 e 5 fotos; 320 a 390 px): contador em uma linha, botões dentro do cartaz (pior folga: 6,5 px em Conferir a 375), no mínimo 110 × 48 px, sem rolagem horizontal.
