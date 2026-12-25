# Bugs e pendências: Autenticação

Achados do code review da etapa 05. Caminhos a partir de `apps/`.

| ID | Severidade | Status | Descrição |
|---|---|---|---|
| BUG-01 | média | corrigido (cf736d0) | CA-28: um login com senha em curso com a senha antiga pode criar sessão depois da troca. `api/src/identidade/senha.ts` confere o hash e só depois cria a sessão; a troca que confirma nesse intervalo não a encerra. |
| BUG-02 | média | corrigido (64050ec) | CA-24: a origem se perde depois de `/termos/texto`. O link em `termos` abre o texto sem origem, e o nome no cabeçalho gera `/termos?origem=/termos/texto`: após aceitar, a pessoa volta ao texto. |
| BUG-03 | baixa | corrigido (7a1fadc) | CA-30: `/termos` sem sessão, mas com cookie, vai a Entrar sem o aviso `sessao-vencida`; o mesmo no aceite e na recusa. |
| BUG-04 | baixa | corrigido (f7fbd86) | CA-21: identificador novo, e-mail não verificado e já em uso mostra `email-de-outra-conta` em vez de `email-nao-verificado`, o que revela que o e-mail tem conta. |
| BUG-05 | baixa | corrigido (077d177) | CA-22 e CA-32: em dois primeiros logins simultâneos com identificadores diferentes e o mesmo e-mail, o perdedor recebe `falha-do-sistema`, sem auditoria. |
| BUG-06 | baixa | corrigido (ab5f8ab) | `DESIGN.md` ("Enquanto uma ação corre, as outras da tela ficam paradas"): no Perfil, a seção de saída fica fora da trava de edição; em Entrar, o botão do Google e o formulário de senha não se bloqueiam. |
| BUG-07 | baixa | corrigido (36e0d98) | `DESIGN.md` ("Consequência antes do toque"): "Sair" (`web/src/perfil/componentes/secao-sair.tsx`) e o botão que grava a senha (`secao-senha.tsx`) não ligam o texto da consequência por `aria-describedby`. |
| BUG-08 | baixa | aberto | CA-27: só a conta existente passa pela transação de `reservar` (`api/src/identidade/senha.ts`). A diferença de poucos ms não se percebe a olho, mas pode ser medida por estatística. |
| BUG-09 | baixa | aberto | Dois retornos simultâneos da mesma pessoa nova criam uma só conta, mas um deles pode voltar a Entrar com `falha-do-sistema`. |
| BUG-10 | baixa | aberto | Em Entrar, se a ida ao Google travar sem sair da página, as outras ações só voltam ao recarregar. |
| BUG-11 | baixa | aberto | No web, `identidade` importa de `anuncios` e `anuncios` importa de volta (níveis de módulo do `CLAUDE.md`). O lint de fronteiras cobre só a API. |
| BUG-12 | baixa | aberto | Não há guard de sessão: cada rota chama a exigência à mão, e esquecer a chamada deixa a rota aberta. O registro leve de `docs/adr/README.md` prevê um guard. |
| BUG-13 | baixa | aberto | Duplicações apontadas no review: as funções `gravar*` de `web/src/identidade/api.ts`; a sequência reservar e conferir em `senha.ts`; o destino de sessão vencida montado no Perfil; os 10 minutos escritos na API e na tela; `primeiro()` repetido nas páginas. |
| BUG-14 | baixa | aberto (antes da `deploy-producao`) | O `compose.yaml` define valores fictícios, inclusive um `SEGREDO_DA_SESSAO` público, então o perfil `app` não falha por ausência (RNF-09). Foi pedido pelo ticket 28 para o ambiente local. |
| BUG-15 | baixa | aberto (condição de ambiente) | O `test:e2e` exige as portas 3000 a 3002 livres: o web e a API de desenvolvimento precisam estar parados. |
| BUG-16 | baixa | aberto (etapa 08) | `CLAUDE.md` ("Resumo", "Stack", "Mapa") e `README.md` ainda dizem que não há conta. Rodar `sincronizar-docs`. |

## Sem teste automatizado

As correções dos BUG-03, 06 e 07, a recusa dos termos e as telas do Perfil não têm teste no repositório. A etapa 06 as confere no navegador, e o login com o Google real depende da issue 45.
