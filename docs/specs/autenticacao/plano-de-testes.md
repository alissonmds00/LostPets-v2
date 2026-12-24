# Autenticação: plano de testes

Fonte: [issue 27](https://github.com/alissonmds00/LostPets-v2/issues/27) (prevalece sobre o `descoberta.md`), [descoberta.md](descoberta.md) e a Política de testes do `CLAUDE.md`. Todos os testes desta feature estão pendentes.

## Como rodar

```sh
npx -y pnpm@12.30.1 run test:unit         # web: 11 pendentes desta feature
npx -y pnpm@12.30.1 run test:integration  # API: 163 pendentes (155 de CA e 8 de RNF)
npx -y pnpm@12.30.1 run test:e2e          # 4 fluxos pendentes, repetidos no desktop (8 execuções)
```

A integração e o E2E precisam de Docker, por causa dos testes já ativos.

**Para ativar um teste:** em `apps/api` e em `apps/web/src`, apague a linha `skip('pendente: ...')`. Em `apps/web/e2e`, troque `test.skip(titulo, pendente(...), corpo)` por `test(titulo, corpo)`. Antes disso, o harness precisa existir (ver abaixo): hoje `obterCenario`, `sistemaComContas` e `enderecoDeRetorno` só lançam `TODO`.

**O que está verificado** (chamando os binários locais, com Node 22): lint e checagem de tipos passam; unitários com 14 verdes e 11 pendentes; integração com 92 verdes e 163 pendentes; o Playwright lista os 8 testes novos (o E2E não foi executado). Os asserts, os seletores de tela e o harness nunca rodaram contra código real.

## CA → testes

Arquivos: `login`, `termos`, `senha`, `perfil`, `auditoria` e `cookie` são `apps/api/test/integration/{login-com-google,termos,senha,perfil-e-sessao,auditoria-e-logs,cookie-e-configuracao}.test.ts`; `fluxos` é `apps/web/e2e/autenticacao-fluxos.spec.ts`; `retorno` é `apps/web/src/identidade/endereco-de-retorno.test.ts`. Nomes abreviados; `(n)` é o número de casos.

| CA | Nível | Arquivo: teste | Casos de borda | Status |
|---|---|---|---|---|
| CA-20 | integração | `login`: pessoa nova; entrar de novo (2); dois retornos simultâneos; nome do Google inválido (4) | chaves do Google não gravadas; nome vazio, espaços, 1 e 61 | pendente |
| CA-21 | integração | `login`: cancelado, fora, resposta inválida (3); desiste em 10 s; e-mail não verificado (2); retorno repetido; sem início | conta existente com e-mail não verificado; retorno em outro aparelho | pendente |
| CA-21 | E2E | `fluxos`: fluxo 4 | cancelamento; sem sessão depois | pendente |
| CA-22 | integração | `login`: mesmo e-mail com outro identificador (2); e-mail atualizado; e-mail de outra conta | maiúsculas; nenhuma das duas contas muda | pendente |
| CA-23 | integração | `termos`: 403 (2); ver a própria conta; sair de todos; versão nova; leituras públicas (3) | sessão sem aceite, vencida e adulterada nas leituras | pendente |
| CA-23 | E2E | `fluxos`: fluxo 2 | nome no cabeçalho leva aos termos | pendente |
| CA-24 | integração | `termos`: grava versão e data; duas vezes (2); versão nova; versão antiga (409); inválida (3) | aceite simultâneo; sem versão | pendente |
| CA-24 | E2E | `fluxos`: fluxo 2 | volta à origem; 18 anos; texto completo | pendente |
| CA-25 | integração | `termos`: conta apagada; entrar de novo; versão anterior aceita | outro aparelho; registro permanece sem e-mail | pendente |
| CA-26 | integração | `senha`: define e entra; 11, 12, 128, 129 (4); sem regra de composição (3); 9 e 11 minutos (2); maiúsculas e espaços | só o hash gravado | pendente |
| CA-26 | E2E | `fluxos`: fluxos 1 e 3 | definir e entrar pela tela | pendente |
| CA-27 | integração | `senha`: mesma resposta; 400 (4); 4 e 5 erros (2); Google e outra conta; 15 minutos (2); janela; senha certa zera; senha nova desbloqueia; paralelo; tempo | conta não nasce por senha; limites do bloqueio | pendente |
| CA-28 | integração | `senha`: troca com a atual; atual errada; 9 e 11 minutos (2); sessão de senha; limite comum; outras sessões (2) | bloqueada não troca; definir e trocar | pendente |
| CA-29 | integração | `perfil`: tamanhos do nome (8); login não desfaz; outra conta; e-mail | espaços nas pontas; campos forjados | pendente |
| CA-30 | integração | `perfil`: 401 (4); 30 dias e sem IP; sem uso (2); renovação; origem de fora (4); origem do site; pedido de outro site (7) | ausente, vencida, encerrada, adulterada; `//`, barra invertida, `javascript:` | pendente |
| CA-30 | unitário | `retorno`: do site (3); recusados (8) | tabulação, barra invertida, relativo | pendente |
| CA-30 | E2E | `fluxos`: fluxos 1 e 3 | volta à origem depois de entrar | pendente |
| CA-31 | integração | `perfil`: "Sair" só a atual; sem sessão; de todos | cookie antigo; outra conta intacta | pendente |
| CA-31 | E2E | `fluxos`: fluxo 3 | Perfil pede para entrar | pendente |
| CA-32 | integração | `auditoria`: um registro por evento (12); sem registro (4); alterar; apagar antes (2) e depois de 6 meses | e-mail desconhecido sem conta; sem IP, e-mail, nome, senha | pendente |
| CA-33 | integração | `auditoria`: auditoria falhando (7); senha errada; login Google (2); banco fora (9); retorno com banco fora | sem efeito parcial; conta nova não sobra; 503 e não 401, igual para qualquer e-mail | pendente |
| CA-34 | integração | `termos`: leituras públicas (3) | sessão inválida responde como visitante | pendente |
| CA-34 | E2E | `fluxos`: fluxo 1 | cabeçalho e detalhe, antes e depois | pendente |
| CA-35 | integração | `auditoria`: logs de sucessos; de falhas; redirecionamentos (3) | valores também codificados para URL | pendente |
| CA-35 | E2E | `fluxos`: fluxos 1 e 3 | logs do web; e-mail fora do HTML público | pendente |
| CA-36 | integração | `perfil`: conta nova; papel informado (3); concedido no banco | nome, senha e aceite | pendente |
| RNF-07 | integração | `cookie`: `HttpOnly` e `SameSite` (2); `Secure` com HTTPS (2) | Google e senha | pendente |
| RNF-07 | E2E | `fluxos`: fluxo 1 | cookie repassado pelo web | pendente |
| RNF-09 | integração | `cookie`: `.env.example` aceito; só com as variáveis antigas; cada variável ausente; limite do ambiente | mensagem sem os valores | pendente |

## Fluxos críticos E2E (4 de no máximo 5)

1. Anúncio, "Entrar" com e-mail e senha, e volta ao mesmo anúncio (CA-26, CA-30, CA-34, CA-35, RNF-07).
2. Primeiro acesso, aceite dos termos e volta à origem (CA-23, CA-24).
3. Definir senha, sair e ser levado a Entrar ao abrir o Perfil; entrar e voltar ao Perfil (CA-26, CA-30, CA-31, CA-35).
4. Volta do Google com erro mostra o motivo e "Tentar de novo" (CA-21).

O E2E não usa o Google: conta e sessão são gravadas no banco de teste. Os fluxos rodam em 390 e 1440 px.

## Casos de borda do backend por operação

Marque quando o teste estiver ativo e verde.

### Iniciar e retorno do Google

- [ ] Dois retornos simultâneos da mesma pessoa nova: uma só conta (CA-20)
- [ ] Nome vazio ou fora de 2 a 60: conta nasce com nome válido, editável (CA-20)
- [ ] Retorno repetido ou sem início: recusado, sem sessão (CA-21)
- [ ] Google fora do ar, sem resposta por 10 s ou com resposta inválida: volta a Entrar, sem conta (CA-21)
- [ ] E-mail não verificado: recusado (CA-21)
- [ ] E-mail de outra conta: recusado, sem ligar as contas (CA-22)
- [ ] E-mail novo já usado: recusado, sem alterar nenhuma das duas (CA-22)
- [ ] Página de origem fora do site: vai para a lista (CA-30)
- [ ] Banco fora do ar: volta a Entrar, sem conta (CA-33)

### Entrar com senha

- [ ] E-mail inexistente, sem senha, errada ou bloqueada: mesmo 401 (CA-27)
- [ ] Tempo sem diferença perceptível entre conta existente e inexistente (CA-27)
- [ ] Tentativas em paralelo contam para o limite (CA-27)
- [ ] Quinto erro; logo antes e logo depois de 15 minutos (CA-27)
- [ ] Senha certa zera a contagem; senha nova pelo Google zera e desbloqueia (CA-27)
- [ ] Falha que não pode ser registrada: 503, igual para qualquer e-mail (CA-33)
- [ ] Entrada ausente ou inválida: 400 (CA-27)
- [ ] E-mail com maiúsculas ou espaços nas pontas (CA-26)

### Definir ou trocar a senha

- [ ] 11, 12, 128 e 129 caracteres (CA-26)
- [ ] Primeira senha 9 e 11 minutos depois do Google (CA-26)
- [ ] Troca sem a atual, 9 e 11 minutos depois do Google (CA-28)
- [ ] Troca sem a atual em sessão aberta com senha: recusada (CA-28)
- [ ] Atual errada conta para o limite (CA-28)
- [ ] Outras sessões encerradas (CA-28)

### Editar o nome

- [ ] 1, 2, 60 e 61 caracteres; só espaços (CA-29)
- [ ] Informar outra conta ou o e-mail não tem efeito (CA-29)

### Aceitar e recusar os termos

- [ ] Aceite repetido: um só registro (CA-24)
- [ ] Versão antiga ou inexistente: recusada (CA-24)
- [ ] Recusa por quem aceitou versão anterior: conta preservada (CA-25)

### Sair e sair de todos os aparelhos

- [ ] "Sair" sem sessão: sucesso (CA-31)
- [ ] "Sair de todos": as demais deixam de valer no pedido seguinte (CA-31)

### Qualquer operação protegida

- [ ] Sem sessão, vencida, encerrada ou adulterada: 401 (CA-30)
- [ ] Sem o aceite atual: 403 (CA-23)
- [ ] Outra conta ou papel informado: sem efeito (CA-29, CA-36)
- [ ] Pedido de outro site que altera dados: recusado (CA-30)
- [ ] Banco fora do ar: 503, sem efeito parcial (CA-33)

### Auditoria, leituras públicas e logs

- [ ] Falha ao gravar o registro: a ação não acontece, nem sobra a conta do primeiro login (CA-33)
- [ ] Cancelamento e problema do Google: sem registro (CA-32)
- [ ] Alterar registro, ou apagar antes de 6 meses: recusado pelo banco (CA-32)
- [ ] Leituras públicas com sessão inválida ou vencida: como a um visitante (CA-23, CA-34)
- [ ] Logs de sucesso e falha sem e-mail, senha, código do Google ou sessão (CA-35)

Não se aplicam: listas vazias e paginação.

## Testes do CA-10 que o ticket do CA-34 precisa mudar

Há um só: `apps/web/e2e/fluxos.spec.ts`, teste `CA-07 CA-09 CA-10 lista até o detalhe e volta, sem contato no HTML`. Ele está ativo e não foi alterado aqui.

- A asserção `toContainText(/ainda não (está|foi) abert/i)` passa a falhar. No lugar: o texto "Entre na sua conta para pedir o contato" e o botão "Entrar".
- A asserção do texto "entrar na conta" e a de nenhum botão ou link de contato continuam valendo.
- O título e o comentário citam o CA-10: trocar por CA-34.

O CA-10 não tem teste de integração. O comentário e o texto em `apps/web/src/anuncios/componentes/tela-detalhe.tsx` também mudam.

## Suposições que os testes fazem

A spec não define estes pontos; o ticket que decidir diferente ajusta o teste no mesmo commit.

- Valores de papel, ação e resultado da auditoria, e nomes dos campos de "Ver a própria conta": em `apps/api/test/suporte/identidade.ts`.
- Códigos de erro e motivos levados a Entrar: os testes só comparam se são iguais ou diferentes, sem fixar o valor.
- Primeira senha ou troca com login do Google antigo: 403. Senha atual errada: 400, 401 ou 403.
- Tempo do CA-27: a mediana de e-mail inexistente fica entre metade e o dobro da de existente.
- Retorno do Google responde com redirecionamento (3xx).
- O registro com mais de 6 meses pode ser apagado.
- Endereço de retorno relativo, sem a barra inicial, leva à lista.
- Tela, com os textos do protótipo: "Entrar", "Entrar com o Google", "Entrar com a senha", "Definir senha", "Trocar senha", "Sair", "Não aceito", "Aceito" e "Tentar de novo"; campos "E-mail", "Senha" (ou "Nova senha"); o motivo do cancelamento contém "cancel".

## Harness: o que o walking skeleton precisa entregar

1. **Configuração antes de tudo:** `ambiente.ts` passa só três variáveis a `lerConfig`. Com as novas obrigatórias, os testes ativos quebram até o harness, `compose.yaml`, `compose.e2e.yaml`, a CI, o `.env.example` e o `.env` local as receberem.
2. **POST e cookies:** um `Aparelho` por navegador, com pote de cookies, `Origin` do site por padrão, redirecionamentos sem seguir e `Set-Cookie` preservado.
3. **Google simulado:** a API roda no processo do teste; interceptar ali só a saída para os endereços do Google e deixar o resto passar. Precisa devolver perfil, códigos e chaves reconhecíveis e simular fora do ar, lentidão e resposta inválida. Conferir na versão instalada do Better Auth quais chamadas são feitas.
4. **Relógio controlado:** adiantar só a data do processo, mantendo os temporizadores reais. Os prazos precisam ser calculados com o relógio da API: o que usar `now()` no SQL não é alcançado, e aí o harness teria de envelhecer as linhas.
5. **Falha de auditoria:** um gatilho de teste na tabela de auditoria que recusa a inclusão, removido na liberação. O banco segue no ar.
6. **Leitura do gravado e limpeza:** implementar as consultas de `Cenario`. `limparBanco` passa a esvaziar as tabelas novas, inclusive a de auditoria; se o banco recusar também `TRUNCATE`, o harness precisa desligar o gatilho ali.
7. **Termos e HTTPS:** um meio de publicar uma versão nova no teste, e o cenário com endereços `https` e com limite de erros configurável.
8. **E2E, `sistemaComContas`:**
   - gravar a conta, com o hash de senha gerado pelo mesmo algoritmo da API;
   - gravar a sessão e pôr o cookie no navegador (se for assinado, com o segredo de teste do `compose.e2e.yaml`);
   - `cancelarNoGoogle`: publicar a porta da API no `compose.e2e.yaml` (hoje `ports: !reset []`) e informar o endereço público dela, impedir a saída para o Google real e chamar o retorno com o cancelamento;
   - `limpar` passa a incluir contas, sessões e auditoria.
   - Os valores fictícios entram só como ambiente do `compose.e2e.yaml`: nenhuma chave de teste na imagem de produção.
9. **Endereço de retorno no web:** decidir onde fica a função e apontar o teste unitário para ela.

## Riscos e limites conhecidos

- **Rotas prontas da biblioteca:** se o tratador do Better Auth for exposto inteiro, rotas como cadastro por e-mail ou alteração de usuário podem contornar CA-20, CA-27, CA-32 e CA-36. Os testes só cobrem as operações do contrato; expor somente elas.
- **CA-33, primeiro login:** a conta nova e o registro precisam ser gravados juntos, ou a conta desfeita. O ticket confere o que a versão instalada do Better Auth permite.
- **CA-21, 10 segundos:** o prazo vale para a espera inteira, não para cada chamada ao Google. Os testes com o Google "lento" levam 10 s reais cada.
- **CA-27 em paralelo:** o teste pega contagem perdida, mas não prova que no máximo 5 senhas são conferidas em uma rajada, o que não se observa de fora. A tentativa precisa ser reservada antes de conferir a senha; verificar na revisão.
- **CA-27, tempo:** medição sujeita a ruído em máquina carregada.
- **CA-30, outro site:** quem chama a API é o servidor web. O ticket precisa repassar o `Origin` ou definir o que vale sem ele.
- **Só de tela, sem teste automatizado** (ficam para os gates): falha ao consultar a conta mostra a página como a um visitante (CA-34); quem já entrou e abre Entrar volta à origem; erro ao lado do campo; nome novo no cabeçalho (CA-29); versão que muda durante a leitura (CA-24); tela de "Não aceito" (CA-25); "Tentar de novo" em Termos e Perfil (CA-33); botão em andamento.
- **RNF-10, RNF-11 e RNF-12:** ficam com os gates e o script de carga. RNF-08 é o CA-31.

## Lacunas

Nenhuma aberta. As seis encontradas na etapa 03 foram decididas pelo usuário em 2026-12-24 e estão na spec e na seção 10 do [descoberta.md](descoberta.md).
