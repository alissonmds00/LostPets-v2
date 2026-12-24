# Autenticação: descoberta

Concluída em 2026-12-23. Os CAs valem como estão na [issue 27](https://github.com/alissonmds00/LostPets-v2/issues/27), que recebeu ajustes na etapa 03 (seção 10). Complementa a [descoberta do produto](../../produto/descoberta.md), cujas decisões continuam valendo. Os termos seguem o [GLOSSARY.md](../../../GLOSSARY.md).

## 1. Problema e sucesso

Publicar anúncio e pedir contato exigem saber quem é a pessoa. Esta feature cria a conta, a sessão e os primeiros registros de auditoria, dos quais as próximas dependem.

**Métrica de sucesso:** quem toca em "Entrar" em um anúncio volta ao mesmo anúncio, já autenticado, em menos de 1 minuto. O retorno é coberto por E2E; o tempo, pela conferência manual com o Google real.

## 2. Escopo

- **Dentro:** tela Entrar, primeiro acesso com aceite, página de termos, Perfil (nome, senha, sair), proteção de rotas na web e na API, papel de administrador no banco, auditoria.
- **Fora:** acesso restrito (RF-07, vai para `deploy-producao`); telas e rotas de administrador (moderação); conta suspensa (`denuncias`); lista de aparelhos conectados; exclusão de conta e limpeza dos registros antigos (`conta-e-privacidade`); limite por IP (`deploy-producao`).

## 3. Requisitos funcionais

| ID | Requisito | Produto |
|---|---|---|
| RF-H | A conta nasce só pelo Google e é reconhecida pelo identificador dele, não pelo e-mail | RF-04 |
| RF-I | Sem o aceite da versão atual dos termos, a conta só faz o que um visitante faz | RF-06 |
| RF-J | O usuário define, troca e recupera a senha, e entra com e-mail e senha | RF-05 |
| RF-K | A sessão dura 30 dias, renovada pelo uso, em vários aparelhos, e pode ser encerrada em um ou em todos | novo |
| RF-L | O usuário vê nome e e-mail no Perfil e edita só o nome | novo |
| RF-M | Os eventos da seção 5 geram registro de auditoria | RF-25 |
| RF-N | O papel de administrador só é concedido direto no banco | RF-08 |
| RF-O | Cabeçalho e explicação do contato mudam conforme a pessoa entrou ou não | novo |

## 4. Critérios de aceite

- **CA-20** (RF-H) Dado uma pessoa sem conta, quando volta do Google com sucesso, então a conta e a sessão são criadas e ela vai aos termos. Entrar de novo, ou dois retornos simultâneos, não cria outra conta.
- **CA-21** (RF-H) Dado cancelamento, falha ou demora do Google, ou e-mail não verificado, quando a pessoa volta, então não há conta nem sessão novas, e a tela Entrar mostra o motivo e "Tentar de novo".
- **CA-22** (RF-H) Dado uma conta existente, quando chega o mesmo e-mail com outro identificador do Google, então o login é recusado, e a tela sugere outra conta Google. Quando chega o mesmo identificador com e-mail novo, então o e-mail da conta é atualizado.
- **CA-23** (RF-I) Dado uma conta sem o aceite atual, quando pede uma rota protegida, então a API responde 403 e a web leva aos termos. A consulta pública continua funcionando.
- **CA-24** (RF-I) Dado a tela de termos, quando a pessoa aceita, então data e versão são gravadas e ela segue para a página de origem. Dado uma versão nova, então um novo aceite é pedido.
- **CA-25** (RF-I) Dado quem nunca aceitou, quando escolhe "Não aceito", então a conta é apagada na hora. Dado quem já aceitou uma versão anterior, então só a sessão é encerrada.
- **CA-26** (RF-J) Dado um usuário sem senha que entrou com o Google há até 10 minutos, quando define uma de 12 a 128 caracteres, então consegue entrar com e-mail e senha. Com login mais antigo, precisa entrar com o Google de novo. Fora desse tamanho, a senha é recusada com explicação.
- **CA-27** (RF-J) Dado e-mail inexistente, senha errada ou conta sem senha, quando tenta entrar, então a resposta é a mesma. Dado 5 erros em 15 minutos na mesma conta, então a senha fica bloqueada por 15 minutos, inclusive a correta, e o login com o Google continua funcionando. A conta bloqueada também recebe a mesma resposta, que sempre cita o limite e sugere o Google: uma mensagem própria revelaria quais e-mails têm conta.
- **CA-28** (RF-J) Dado um usuário com senha, quando a troca, então precisa da senha atual ou de um login com o Google feito há até 10 minutos. Definir ou trocar encerra as outras sessões e mantém a atual.
- **CA-29** (RF-L) Dado um usuário, quando edita o nome com 2 a 60 caracteres, então o novo nome aparece no Perfil e no cabeçalho, e um login posterior não o desfaz. Ninguém altera nome de outra conta, e o e-mail não é editável.
- **CA-30** (RF-K) Dado sessão ausente, vencida, encerrada ou adulterada, quando pede uma rota protegida, então a API responde 401, e a web leva a Entrar e depois devolve à origem. Um endereço de retorno fora do site é ignorado.
- **CA-31** (RF-K) Dado sessões em dois aparelhos, quando escolhe "Sair", então só a atual termina; quando escolhe "Sair de todos os aparelhos", então todas deixam de valer no pedido seguinte.
- **CA-32** (RF-M) Dado um evento da seção 5, quando ele acontece, então há um registro com conta, ação, momento, resultado e código da requisição, sem IP, e-mail, nome nem senha. O banco recusa alterar um registro e recusa apagar um com menos de 6 meses.
- **CA-33** (RF-M) Dado que a auditoria não pode ser gravada, quando ocorre um login, aceite, mudança de nome ou de senha, então a ação não acontece e a pessoa vê uma saída clara.
- **CA-34** (RF-O) Dado um visitante, então o cabeçalho mostra "Entrar" e o detalhe mostra "Entre na sua conta para pedir o contato", com o botão "Entrar". Dado um usuário, então o cabeçalho mostra o primeiro nome, que leva ao Perfil, e o detalhe explica que o pedido de contato ainda não está disponível, sem botão.
- **CA-35** (RF-H, RF-J) Dado qualquer fluxo desta feature, então e-mail, senha, código do Google e identificador de sessão não aparecem em logs. E-mail, senha e identificador de sessão também não aparecem em URLs, e o e-mail só aparece no HTML do Perfil da própria pessoa.
- **CA-36** (RF-N) Dado um pedido que tenta informar o papel, quando é processado, então o papel da conta não muda.

A numeração continua a da `listagem-publica` (CA-01 a CA-19, RF-A a RF-G), porque o gate de rastreabilidade busca o ID no nome dos testes. O CA-34 substitui o CA-10 de lá; os testes daquele critério precisam acompanhar.

## 5. Dados e domínio

| Entidade | Módulo | Regra |
|---|---|---|
| Conta | `identidade` | id UUID v7, nome, e-mail único, papel (padrão: usuário) |
| Credencial | `identidade` | vínculo com o Google (identificador único) ou hash da senha; as chaves de acesso que o Google devolve não são guardadas |
| Sessão | `identidade` | validade, momento e meio do login; sem IP |
| Aceite | `identidade` | conta, versão dos termos e momento; cobre também a declaração de 18 anos ou mais |
| Registro de auditoria | `auditoria` | conta (se conhecida), ação, momento, resultado, código da requisição |

**Eventos auditados:** login, falha de login, aceite, recusa, senha definida, senha trocada, nome alterado, saída de todos os aparelhos. A falha com e-mail desconhecido entra sem o e-mail digitado.

O registro sobrevive à conta apagada no CA-25 e guarda só o identificador dela. `identidade` (nível 1) chama `auditoria` (nível 0) pela interface pública.

## 6. Casos de borda do backend

| Tema | Comportamento |
|---|---|
| Entrada inválida e limites | senha com 11, 12, 128 e 129 caracteres; nome com 1, 2, 60 e 61; retorno para outro site (CA-26, CA-29, CA-30) |
| Autorização | sem sessão 401; sem aceite 403; recurso de outra conta (CA-23, CA-29, CA-30, CA-36) |
| Concorrência e idempotência | retornos simultâneos do Google; aceite repetido não duplica; tentativas de senha em paralelo não furam o limite (CA-20, CA-24, CA-27) |
| Dependência externa | Google fora do ar ou lento; banco indisponível (CA-21, CA-33) |
| Datas e fusos | instantes em UTC; vencimento da sessão, dos 10 e dos 15 minutos testados com relógio controlado |
| Duplicidade | e-mail e identificador do Google únicos (CA-20, CA-22) |

## 7. Requisitos não funcionais

- **Segurança:** cookie `HttpOnly` e `SameSite=Lax`, e `Secure` quando houver HTTPS; sessão conferida no banco a cada pedido; ações que mudam dados só aceitam a origem do próprio site.
- **Configuração:** limites de tentativa, chaves do Google e segredo da sessão vêm do `.env` e são obrigatórios na subida. O `.env.example` traz valores fictícios, com os quais tudo funciona menos o login pelo Google.
- **Acessibilidade e idioma:** WCAG 2.2 AA, incluindo colar senha e gerenciador de senhas; somente pt-BR.

## 8. Fluxos E2E

O E2E não passa pelo Google: usa conta e sessão gravadas no banco de teste.

1. Anúncio, "Entrar" com e-mail e senha, e volta ao mesmo anúncio (CA-26, CA-30, CA-34).
2. Primeiro acesso, aceite dos termos e volta à origem (CA-23, CA-24).
3. Definir senha, sair e ser levado a Entrar ao abrir o Perfil (CA-26, CA-30, CA-31).
4. Volta do Google com erro mostra o motivo e "Tentar de novo" (CA-21).

## 9. Contexto de design

Público, tom, referências e tema estão no [PRODUCT.md](../../../PRODUCT.md) e no [DESIGN.md](../../../DESIGN.md). Próprio desta feature:

- **Entrar:** botão do Google em destaque; abaixo, "Entrar com e-mail e senha". Sem cadastro manual, e a tela diz isso.
- **Termos no primeiro acesso:** resumo curto, link para o texto completo, um só aceite com a declaração de 18 anos, e "Não aceito" dizendo o que acontece.
- **Perfil:** nome, e-mail (só leitura), senha, "Sair" e "Sair de todos os aparelhos".
- **Estados a desenhar:** falha e cancelamento do Google, e-mail de outra conta Google, senha recusada, sessão vencida, versão nova dos termos.

## 10. Decisões

No [registro leve](../../adr/README.md#registro-leve), feature `autenticacao` (10 linhas); nenhuma atendeu aos três critérios de ADR completo. ADRs aplicáveis: [0004](../../adr/0004-excluir-conta-com-retencao-restrita.md), com ressalva acrescentada para a recusa dos termos, e [0005](../../adr/0005-integrar-modulos-por-chamada-direta-e-fila-com-reconciliacao.md).

**Decididas na etapa 03 (2026-12-24)**, com a aprovação do protótipo, e já escritas na spec:

- a API desiste do Google depois de 10 segundos sem resposta (CA-21);
- "Sair de todos os aparelhos" funciona sem o aceite (CA-23);
- a senha certa zera a contagem de erros; outra senha, definida depois de confirmar com o Google, zera e desbloqueia (CA-27);
- no login com o Google, só e-mail não verificado e e-mail de outra conta geram "falha de login" (CA-32);
- sem auditoria, a conta do primeiro login não permanece, e a falha de senha responde 503 para qualquer e-mail (CA-33);
- "Ver a própria conta" informa se a sessão foi aberta com o Google há até 10 minutos, para a tela pedir a confirmação antes de a pessoa digitar a senha, e se ela já aceitou alguma versão dos termos, para a tela dizer a consequência certa da recusa;
- "Sair" leva a Entrar, com a confirmação (CA-31).

Fatos verificados no código do Better Auth 1.7.31, a reconferir na versão instalada:
- o gancho posterior à gravação roda depois do commit; por isso o login é auditado antes de criar a sessão;
- `setPassword` recusa quem já tem senha; a recuperação exige código próprio;
- o endereço de troca de código do Google é fixo; os testes de integração precisam interceptar essa chamada;
- um e-mail igual pode ligar contas diferentes; é preciso desligar essa ligação (CA-22).

## 11. Pendências e adiamentos

| Item | Resolver em |
|---|---|
| Criar a credencial OAuth no Google Cloud e conferir o login real (humano) | antes do gate da etapa 06 |
| Texto dos termos: rascunho simples, sem revisão jurídica | etapa 05; revisão antes de divulgar |
| Termos sem canal de contato nem exclusão da conta a pedido, que ainda não existem | antes de abrir ao público |
| Fonte do botão do Google diferente da pedida nas regras de marca | `deploy-producao` |
| Login pelo celular na rede local: o Google exige HTTPS fora de `localhost` | `deploy-producao` |
| Chamada direta do navegador à API, com CORS e CSRF | reavaliar em `publicar-pet` |
| IP na auditoria e limite por IP | reavaliar em `deploy-producao` |
