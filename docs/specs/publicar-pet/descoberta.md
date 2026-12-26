# Publicação de anúncio: descoberta

Concluída em 2026-12-25. Os CAs valem como estão na [issue 48](https://github.com/alissonmds00/LostPets-v2/issues/48). Complementa a [descoberta do produto](../../produto/descoberta.md), cujas decisões continuam valendo. Os termos seguem o [GLOSSARY.md](../../../GLOSSARY.md).

## 1. Problema e sucesso

Hoje a lista só tem exemplos: quem perdeu ou encontrou um pet não consegue anunciar. Esta feature permite publicar e corrigir um anúncio, e dela dependem contato, moderação e alertas.

**Métrica de sucesso:** publicar um anúncio pelo celular em menos de 2 minutos. O E2E prova que o fluxo funciona; o tempo é cronometrado por uma pessoa na etapa 06.

## 2. Escopo

- **Dentro:** formulário em passos, fotos, localização do aparelho, contato, limite de publicações, edição do próprio anúncio, compartilhar, versão nova dos termos, vínculo do anúncio com a conta.
- **Fora:** encerrar com desfecho e "Meus anúncios" (`gerir-anuncio`); CEP (`endereco-por-cep`); verificação das fotos (`moderacao-fotos`); ver o contato (`contato-auditoria`); tela de exclusão de conta (`conta-e-privacidade`).

## 3. Requisitos funcionais

| ID | Requisito | Produto |
|---|---|---|
| RF-P | O usuário publica anúncio de Perdido, Encontrado ou Doação, que nasce Ativo | RF-09 |
| RF-Q | Cada conta publica até 5 anúncios em 30 dias corridos | RF-14 |
| RF-R | A localização vem do aparelho, e só a aproximada existe no sistema | RF-11 |
| RF-S | As fotos são reduzidas no navegador e recriadas no servidor, sem metadados | RF-12 |
| RF-T | O anúncio tem um contato, que nunca é público | RF-09 |
| RF-U | O anunciante edita o próprio anúncio | parte do RF-13 |
| RF-V | O anúncio pertence a uma conta, e o vínculo se desfaz quando ela é excluída | novo |
| RF-W | Publicação e edição são auditadas, com o identificador do anúncio | RF-25 |
| RF-X | Uma versão nova dos termos cobre telefone, fotos e localização aproximada | RF-06 |
| RF-Y | Depois de publicar, o anunciante recebe a confirmação e pode compartilhar | novo |

## 4. Critérios de aceite

- **CA-37** (RF-P) Dado um usuário com o aceite atual, quando envia dados válidos, então o anúncio nasce Ativo e aparece na lista e no detalhe.
- **CA-38** (RF-P) Dado quem não tem sessão, quando tenta publicar, então a API responde 401 e a web leva a Entrar e devolve ao formulário. Sem o aceite atual, a API responde 403 e a web leva aos termos.
- **CA-39** (RF-P) Dado um campo ausente ou inválido, quando envia, então nada é gravado e a tela aponta cada erro ao lado do campo.
- **CA-40** (RF-Q) Dado 5 anúncios da conta nos últimos 30 dias, em qualquer estado, quando tenta o 6º, então é recusado com a data da próxima vaga. A tela avisa antes do preenchimento. Envios simultâneos não furam o limite, que vale também para administradores.
- **CA-41** (RF-P) Dado um envio já aceito, quando a mesma conta o repete com a mesma chave, em sequência ou ao mesmo tempo, então recebe o mesmo anúncio, sem criar outro nem gastar o limite.
- **CA-42** (RF-R) Dado uma coordenada conhecida, quando publica, então o valor original não aparece no banco, na resposta nem nos logs, mesmo que o navegador não a tenha arredondado.
- **CA-43** (RF-R) Dado permissão negada, margem de erro acima de 2 km, ponto fora do Brasil ou pessoa longe do local, então não é possível publicar, e a tela explica o motivo e o próximo passo.
- **CA-44** (RF-S) Dado de 1 a 5 imagens JPEG, PNG ou WebP de até 3 MB, quando envia, então elas são gravadas na ordem escolhida, sem metadados e na posição correta. Outro formato, arquivo corrompido, tamanho ou quantidade fora disso são recusados pelo conteúdo, não pelo nome.
- **CA-45** (RF-P, RF-U) Dado falha do armazenamento, do banco ou da auditoria, quando publica ou edita, então nada muda, o formulário continua preenchido e a tela oferece "Tentar de novo".
- **CA-46** (RF-T) Dado um contato, quando publica, então só número brasileiro com DDD válido é aceito. Nome e número do contato não aparecem em resposta ou HTML públicos nem em logs.
- **CA-47** (RF-U) Dado o próprio anúncio, quando edita, então a mudança aparece na visita seguinte. Tipo, data de publicação e posição na lista não mudam, e a edição não conta no limite.
- **CA-48** (RF-U) Dado anúncio de outra conta, ou Encerrado, Expirado ou Suspenso, quando tenta editar, então é recusado sem efeito, inclusive para administradores.
- **CA-49** (RF-W) Dado uma publicação ou edição, quando ela acontece, então há um registro de auditoria com o identificador do anúncio, sem o conteúdo nem o que mudou.
- **CA-50** (RF-V) Dado uma conta com anúncios fora do ar, quando ela é apagada, então os anúncios ficam sem dono. O banco recusa anúncio Ativo ou Em análise sem dono.
- **CA-51** (RF-X) Dado quem aceitou a versão anterior dos termos, quando tenta publicar, então precisa aceitar a nova.
- **CA-52** (RF-P) Dado o formulário em andamento, quando a página é recarregada, então os textos permanecem naquela aba, menos WhatsApp e localização; as fotos são escolhidas de novo. Ao publicar, o rascunho é apagado.
- **CA-53** (RF-Y) Dado um anúncio recém-publicado, então o detalhe mostra a confirmação. No próprio anúncio, em qualquer visita, o anunciante vê "Este anúncio é seu", "Compartilhar" e "Editar anúncio", e ninguém mais vê.

A numeração continua a da `autenticacao` (CA-36, RF-O), porque o gate de rastreabilidade busca o ID no nome dos testes.

## 5. Dados e domínio

| Dado | Regra |
|---|---|
| Obrigatórios | tipo, 1 a 5 fotos, espécie, título, descrição, localização, bairro, cidade, UF, contato e, menos em Doação, data do ocorrido |
| Opcionais | nome do pet, sexo, porte, cor, ponto de referência |
| Tamanhos | título 5 a 80; descrição 10 a 1000; bairro até 80; ponto de referência até 120; nome do pet e cor até 60 |
| Data do ocorrido | até 1 ano antes da publicação e nunca depois dela, no fuso de Brasília |
| Cidade e UF | escolhidas na lista de municípios do IBGE |
| Contato | nome, preenchido com o da conta e editável; WhatsApp celular ou fixo, sem verificar a posse do número |
| Conta | obrigatória em Ativo e Em análise; os exemplos pertencem a uma conta fictícia, que não entra no sistema |

Um aviso pede para não escrever endereço nem telefone em texto público, sem bloquear. O módulo `localizacao` (nível 0) nasce aqui, com o arredondamento e os municípios.

## 6. Casos de borda do backend

| Tema | Comportamento |
|---|---|
| Entrada inválida e limites | tamanhos no limite e fora dele; arquivo que não é imagem; 0 e 6 fotos; data futura (CA-39, CA-44) |
| Autorização | sem sessão, sem aceite, anúncio alheio, outra origem (CA-38, CA-48) |
| Concorrência e idempotência | limite com envios simultâneos; chave repetida; em duas edições ao mesmo tempo, vale a última (CA-40, CA-41) |
| Dependência externa | armazenamento lento ou fora do ar; banco fora do ar (CA-45) |
| Datas e fusos | virada do dia em Brasília; 30º dia do limite, com relógio controlado (CA-39, CA-40) |
| Duplicidade | mesmo envio não duplica; anúncios parecidos são permitidos (CA-41) |

Listas vazias e paginação não mudam.

## 7. Requisitos não funcionais

- **Configuração:** quantidade e período do limite e tamanho da foto vêm do `.env`. A API passa a exigir também as variáveis do armazenamento.
- **Desempenho:** a lista continua em até 300 ms (p95).
- **Acessibilidade e idioma:** WCAG 2.2 AA, com reordenação de fotos sem arrastar; somente pt-BR.

## 8. Fluxos E2E

1. Entrar, publicar um Perdido com foto e ver o detalhe (CA-37, CA-38, CA-53).
2. Ter a localização negada e receber orientação (CA-43).
3. Editar o próprio anúncio (CA-47).
4. Falhar no envio, tentar de novo e não duplicar (CA-41, CA-45).
5. Chegar ao limite e ver o aviso antes do formulário (CA-40).

## 9. Contexto de design

Público, tom, referências e tema estão no [PRODUCT.md](../../../PRODUCT.md) e no [DESIGN.md](../../../DESIGN.md). Próprio desta feature:

- **Entrada:** "Publicar anúncio" no cabeçalho, visível a todos.
- **Seis passos:** Tipo → Fotos → O pet → Onde e quando → Título, descrição e contato → Conferir.
- **Conferir:** mostra o anúncio como ficará, separa o público do que não é, e tem "Alterar" em cada parte. A edição abre direto nele.
- **Onde e quando:** antes de pedir a permissão, pergunta se a pessoa está perto do local.
- **Título:** vem com uma sugestão editável, montada com os dados já informados.
- **Estados a desenhar:** limite atingido, permissão negada, margem ruim, foto recusada, envio com progresso, falha com "Tentar de novo", publicado, próprio anúncio.

## 10. Decisões

No [registro leve](../../adr/README.md#registro-leve), feature `publicar-pet` (8 linhas); nenhuma atendeu aos três critérios de ADR completo. ADRs aplicáveis: [0002](../../adr/0002-gravar-somente-localizacao-aproximada.md), [0004](../../adr/0004-excluir-conta-com-retencao-restrita.md) e [0005](../../adr/0005-integrar-modulos-por-chamada-direta-e-fila-com-reconciliacao.md).

Fatos verificados em 2026-12-25:
- Next 16.5.3: o corpo que passa pelo `proxy.ts` é cortado em 10 MB por padrão; a rota de envio precisa sair dele e refazer o código da requisição e o registro;
- `sharp`: remove os metadados por padrão, inclusive a orientação, que precisa ser aplicada antes;
- o web desiste da API em 5 segundos, pouco para um envio de fotos;
- IBGE: a API de localidades traz 5.571 municípios, sem nome repetido na mesma UF; o contorno do país em qualidade intermediária (cerca de 1.200 pontos) inclui Foz do Iguaçu e exclui La Paz, Assunção e Ciudad del Este, mas não traz Fernando de Noronha, que precisa ser acrescentada. Na qualidade mínima, Foz fica fora.

## 11. Pendências e adiamentos

| Item | Resolver em |
|---|---|
| Condições de uso e citação da fonte dos dados do IBGE | ticket das cidades |
| Anúncio passa a nascer Em análise | `moderacao-fotos`, antes de abrir o cadastro |
| Publicar sem estar no local ou sem dar a permissão; conferir o ponto com a cidade | `endereco-por-cep` |
| Registrar no anúncio a origem do ponto (aparelho, CEP ou município), como prevê o ADR-0001; hoje só existe a do aparelho | `endereco-por-cep` |
| Teste em iPhone real, com HEIC e localização, que exige HTTPS fora de `localhost` | `deploy-producao` |
| Limpeza de fotos soltas no armazenamento | `conta-e-privacidade` |
| Tirar os anúncios do ar antes de apagar a conta, ou o banco recusa | `conta-e-privacidade` |
| Faixa "os anúncios são exemplos" deixa de ser verdade com anúncios reais; é desligada no `.env` | abertura do cadastro |
