# Decisões de arquitetura

Este diretório registra as escolhas de arquitetura do projeto, as opções que foram consideradas e os tradeoffs aceitos.

## Como registrar

| A decisão é… | Registro |
|---|---|
| difícil de reverter **e** surpreendente sem contexto **e** um tradeoff real | **ADR completo**: copie [`_modelo-adr.md`](_modelo-adr.md) para `NNNN-titulo.md` e adicione ao índice abaixo |
| qualquer outra escolha que valha lembrar | **Uma linha** no registro leve abaixo |

> ⚑ **DECISÃO PADRÃO (D14): registro em dois níveis.** O `grill-with-docs` só escreve ADR quando os três critérios acima são atendidos, e muitas sessões terminam sem nenhum. **Motivo:** você quer fortalecer o seu conhecimento de arquitetura, e decisões menores também ensinam. O registro leve captura essas decisões sem o custo de um ADR completo. **Alternativas não escolhidas:** ADR completo para tudo (burocrático e caro em tokens) ou só os ADRs do `grill-with-docs` (perde a maior parte do aprendizado).

**Promova** uma linha do registro leve a ADR completo quando ela começar a doer para reverter ou gerar dúvida recorrente. Ao substituir um ADR, mude o status do antigo para "Substituído por ADR-XXXX" e nunca o apague: o histórico do raciocínio também é conhecimento.

## Índice de ADRs

| Nº | Decisão | Status | Data | Feature |
|---|---|---|---|---|
| [0001](0001-geocodificar-cep-com-tabela-propria-do-ibge.md) | Geocodificar CEP com tabela própria derivada do CNEFE 2022 (IBGE) | Aceito | 2026-12-23 | Concepção |
| [0002](0002-gravar-somente-localizacao-aproximada.md) | Gravar somente a localização aproximada do anúncio | Aceito | 2026-12-23 | Concepção |
| [0003](0003-usar-drizzle-com-postgis.md) | Usar Drizzle com PostGIS para persistência e consultas geográficas | Aceito | 2026-12-23 | Concepção |
| [0004](0004-excluir-conta-com-retencao-restrita.md) | Excluir conta com carência de 7 dias e retenção restrita de 6 meses | Aceito | 2026-12-23 | Concepção |
| [0005](0005-integrar-modulos-por-chamada-direta-e-fila-com-reconciliacao.md) | Integrar módulos por chamada direta em um só sentido e fila com reconciliação | Aceito | 2026-12-23 | Concepção |

## Registro leve

| Data | Decisão | Alternativa principal descartada | Tradeoff em uma linha | Feature |
|---|---|---|---|---|
| 2026-12-23 | Contato liberado na hora do pedido, com registro | Contato mediado por mensagem | Rapidez com o pet na rua em troca de menos controle do anunciante | Concepção |
| 2026-12-23 | Upload de fotos passa pela API, que limpa metadados antes de gravar | Upload direto ao storage com URL assinada | Uso de memória e banda da API em troca de nunca gravar foto com GPS | Concepção |
| 2026-12-23 | Fotos no Cloudflare R2 em produção e LocalStack 4.12 em desenvolvimento e CI | AWS S3 em produção | Saída de dados grátis em troca de um emulador congelado, sem atualizações | Concepção |
| 2026-12-23 | Limites de uso (contatos, publicações, tamanho de foto) configuráveis por variável de ambiente | Valores fixos no código | Ajuste sem alterar código em troca de mais configuração para validar na subida | Concepção |
| 2026-12-23 | Auditoria guardada por 6 meses, sem registrar visualizações | Registrar todo acesso | Menos volume e vigilância em troca de não reconstruir navegação | Concepção |
| 2026-12-23 | Alertas somente por web push, sem e-mail | Push e e-mail | Menos dependência de terceiros em troca de não alcançar iPhone sem o app instalado | Concepção |
| 2026-12-23 | Moderação automática de fotos pela API da OpenAI; em falha, o anúncio vai para o administrador | Modelo local (NSFWJS) | Detecta também violência em troca de enviar a foto a um terceiro | Concepção |
| 2026-12-23 | Lista de avisos dentro do app como reserva do push | Depender só do push | Ninguém fica sem aviso em troca de mais uma tela | Concepção |
| 2026-12-23 | Monorepo com pnpm workspaces: `apps/web`, `apps/api`, `packages/contracts` | Turborepo ou dois repositórios | Mudança única em API e web em troca de CI sem cache de build | Concepção |
| 2026-12-23 | Sete módulos por domínio, sem leitura de tabelas alheias, verificados por lint | Três módulos grandes | Fronteiras claras em troca de mais cerimônia | Concepção |
| 2026-12-23 | Conta criada só pelo Google; senha opcional definida no perfil | Cadastro por e-mail e senha | Sem envio de e-mail nem sequestro prévio de conta em troca de exigir conta Google | Concepção |
| 2026-12-23 | Better Auth com sessão no PostgreSQL | JWT com refresh token | Revogação imediata em troca de uma consulta ao banco por requisição | Concepção |
| 2026-12-23 | Web e API em subdomínios separados | Um só domínio com proxy | Independência entre os dois em troca de configurar CORS e cookie do domínio pai | Concepção |
| 2026-12-23 | VPS único com Docker Compose, HTTPS automático e backup diário por 14 dias | Railway | Custo fixo e aprendizado de operação em troca de cuidar do servidor | Concepção |
| 2026-12-23 | Logs estruturados com código por requisição, verificação de saúde e monitor externo | Sentry ou OpenTelemetry | Simplicidade em troca de investigar erros nos logs, sem agrupamento | Concepção |
| 2026-12-23 | Acesso restrito por variável de ambiente (`whitelist`): só administradores entram, e os demais ficam registrados à espera | Lista de e-mails no `.env` | Abertura com uma mudança de configuração em troca de guardar dados de quem ainda não usa | Concepção |
| 2026-12-23 | Papel de administrador concedido direto no banco | Tela de gestão de papéis | Nenhuma tela a construir em troca de um passo manual sem registro de auditoria | Concepção |
| 2026-12-23 | Contato em tabela separada (`anuncio_contato`), que a consulta pública nunca toca | Colunas na tabela do anúncio | Vazar exige um JOIN explícito, em troca de mais uma tabela | listagem-publica |
| 2026-12-23 | Paginação por cursor (data de publicação e id), 20 por vez, com botão "Ver mais" | Páginas numeradas com OFFSET | Tempo estável e sem itens repetidos em troca de não saltar páginas nem mostrar o total | listagem-publica |
| 2026-12-23 | Título escrito pelo anunciante; telefone em texto público não é barrado nem mascarado | Título montado pelo sistema e texto validado | Liberdade de expressão em troca de o contato poder contornar a auditoria | listagem-publica |
| 2026-12-23 | Fotos servidas direto do bucket público; o banco guarda só a chave | Fotos servidas pela API | Nenhuma banda da API em troca de a URL funcionar até a foto ser apagada | listagem-publica |
| 2026-12-23 | Faixa de demonstração em todas as páginas, ligada por variável de ambiente | Marca de exemplo em cada anúncio | Domínio sem conceito temporário em troca de não misturar exemplos e anúncios reais | listagem-publica |
| 2026-12-23 | Contrato entre web e API em esquemas Zod (`packages/contracts`), validados pelo suporte nativo do NestJS 12 | Cliente gerado a partir de OpenAPI | Uma só fonte de tipos e validação em troca de servir só a clientes TypeScript | listagem-publica |
| 2026-12-23 | Lista e detalhe montados no servidor a cada requisição, sem cache | Cache de 60 segundos | Anúncio fora do ar some na hora em troca de toda visita custar API e banco | listagem-publica |
| 2026-12-23 | Testes de integração com PostGIS descartável via Testcontainers | Banco de teste no Compose | Isolamento e mesmo comando na CI em troca de alguns segundos e Docker ligado | listagem-publica |
| 2026-12-23 | Node 24, NestJS 12, Next.js 16, Drizzle 0.45 e TypeScript 6.0 | TypeScript 7 e Drizzle 1.0 rc | Lint com tipos e versões finais em troca de duas migrações futuras | listagem-publica |
| 2026-12-23 | Compose sobe só a infraestrutura; o perfil `app` sobe também web e API nas imagens reais | Tudo sempre em contêineres | Recarga rápida no Windows em troca de dois modos de rodar | listagem-publica |
| 2026-12-23 | Desempenho medido por script local de carga, sem travar a CI | Teste de carga como gate da CI | CI sem falha intermitente em troca de uma piora futura poder passar despercebida | listagem-publica |
| 2026-12-23 | UUID v7 como identificador e no endereço do detalhe (`/anuncios/<id>`) | Título na URL com id curto | Link estável e índice compacto em troca de o id revelar o momento da criação | listagem-publica |
| 2026-12-23 | Acesso restrito (`whitelist`) sai da autenticação e entra com o deploy | Implementar já, com o sistema só local | Menos telas e nenhuma conta à espera em troca de o deploy ganhar um pré-requisito | autenticacao |
| 2026-12-23 | O Next intermedeia as chamadas à API e repassa o cookie de sessão; o navegador só visita a API no vai e volta do Google | Navegador chama a API direto | Sem CORS por enquanto em troca de um salto a mais por chamada; reavaliar em `publicar-pet` | autenticacao |
| 2026-12-23 | Integração própria do Better Auth com o NestJS, no módulo `identidade` | Pacote `@thallesp/nestjs-better-auth` | Sem dependência da comunidade em troca de manter um adaptador e um guard | autenticacao |
| 2026-12-23 | Google simulado só nos testes de integração; o E2E grava a sessão no banco de teste | Google simulado também no E2E | Nenhuma chave de teste na imagem de produção em troca de conferir o login real à mão | autenticacao |
| 2026-12-23 | Sessão de 30 dias, renovada pelo uso, em vários aparelhos | Sessão curta de 7 dias | Entrar de novo raramente em troca de uma sessão roubada durar mais, até ser revogada | autenticacao |
| 2026-12-23 | Senha de 12 a 128 caracteres; definir a primeira, ou outra sem a atual, exige login com o Google há até 10 minutos | Redefinição por link enviado por e-mail | Sem envio de e-mail em troca de código próprio e de depender do Google | autenticacao |
| 2026-12-23 | Registro de auditoria só com conta, ação, momento, resultado e código da requisição, imutável por regra do banco | Guardar também IP e navegador | Menos dado pessoal em troca de investigar abusos sem IP; reavaliar em `deploy-producao` | autenticacao |
| 2026-12-23 | Exceção para o login: a auditoria é gravada antes de criar a sessão, fora da transação dela | Gatilho no banco ou gravação após o commit | Nenhum login sem registro em troca de, em falha rara, sobrar registro sem login | autenticacao |
| 2026-12-23 | Limite de tentativas de senha por conta (5 erros em 15 minutos), no `.env` | Limite por IP | Funciona com o Next no meio e não tranca o Google em troca de não conter ataque espalhado por muitas contas | autenticacao |
| 2026-12-23 | Mesmo e-mail com outro identificador do Google é recusado | Ligar as contas pelo e-mail | E-mail reciclado não dá acesso à conta alheia em troca de um caso raro sem solução automática | autenticacao |
| 2026-12-25 | Anúncio nasce Ativo até existir a verificação de fotos, com a escolha em um só ponto do código | Nascer Em análise desde já | A publicação aparece na lista em troca de foto sem verificação enquanto o sistema é só local; reavaliar em `moderacao-fotos` | publicar-pet |
| 2026-12-25 | Fotos e dados passam pelo Next em um só envio, em rota fora do `proxy.ts` | Navegador direto na API com CORS, ou uma foto por vez | Sessão e origem como já são, e tudo ou nada, em troca de um salto a mais e de repetir o envio inteiro na falha | publicar-pet |
| 2026-12-25 | Fotos recriadas no servidor com `sharp`, em JPEG de até 1200 px, sem guardar o original | Só retirar os metadados, ou gerar vários tamanhos | Nada estranho embutido e um só arquivo em troca de processador e de não poder aumentar depois | publicar-pet |
| 2026-12-25 | Anúncio ligado à conta por chave estrangeira que fica vazia quando a conta é apagada; o banco exige dono em Ativo e Em análise | Apagar o anúncio junto, ou não usar chave estrangeira | Exclusão de conta possível sem perder a referência das fotos em troca de `anuncios` depender da tabela de `identidade` | publicar-pet |
| 2026-12-25 | Chave única por envio, gerada no formulário | Detectar anúncio parecido | Repetição segura em troca de um dado técnico a mais no anúncio | publicar-pet |
| 2026-12-25 | Bairro digitado e cidade escolhida na lista de municípios do IBGE | Serviço externo de mapas a partir da coordenada | Nenhuma localização enviada a terceiros em troca de mais toques e de o texto poder não bater com o ponto | publicar-pet |
| 2026-12-25 | Coordenada arredondada já no navegador e de novo no servidor | Arredondar só no servidor | O ponto exato não sai do aparelho em troca de repetir a regra nos dois lados | publicar-pet |
| 2026-12-25 | Registro de auditoria ganha o identificador do anúncio, sem o conteúdo nem o que mudou | Guardar o antes e o depois | Diz qual anúncio foi tocado sem copiar dado pessoal em troca de não reconstruir a edição | publicar-pet |
| 2026-12-26 | CEP consultado por um endpoint da API (`POST /localizacao/cep`, com o CEP no corpo para não cair em log; módulo `localizacao`): a tabela local dá cidade e ponto, e o ViaCEP, com prazo curto, só rua e bairro; ao publicar, o servidor recalcula tudo a partir do CEP | Navegador chamando o ViaCEP direto, ou só a tabela local | Mesma cidade da tela ao banco e falha do ViaCEP coberta por teste de integração em troca de um cliente HTTP na API e de todas as consultas saírem do mesmo IP | endereco-por-cep |
| 2026-12-26 | Tabela de CEP gerada uma vez por script a partir do CNEFE 2022 e versionada como `.csv.gz`; ponto do CEP = mediana dos endereços com `NV_GEO_COORD` 1 a 4, com 3 casas decimais; centro da cidade calculado dos mesmos dados; carga por comando repetível | Baixar e processar os 3,7 GB do IBGE em cada ambiente, ou guardar o arquivo no armazenamento de objetos | Mesmos dados em todo ambiente e subida sem depender do IBGE em troca de cerca de 10 MB binários no histórico do Git | endereco-por-cep |
| 2026-12-26 | Com a localização do aparelho, a cidade do CEP mais próximo é sugerida; trocar por outra só gera aviso, sem bloquear | Contorno das cidades do IBGE com recusa, ou distância até o centro da cidade | Nenhum dado novo e nenhuma recusa injusta na divisa em troca de aceitar cidade que não bate com o ponto | endereco-por-cep |
| 2026-12-26 | Consulta de CEP só com sessão e com limite por conta no `.env` | Endpoint público com limite por IP | IP do servidor protegido de bloqueio no ViaCEP e sem varredura de CEPs em troca de visitantes ainda não consultarem (decidir em `busca-por-raio`) | endereco-por-cep |
| 2026-12-28 | Exceção à regra de níveis, só na composição: `app.module.ts` injeta em `localizacao` (nível 0) as guardas de `identidade` (origem do pedido, sessão e aceite) pelo símbolo `GUARDAS_DA_CONTA`; o módulo não importa `identidade` | Pôr a consulta de CEP em um módulo de nível acima | O CEP continua todo em `localizacao`, em troca de uma ligação que o lint de fronteiras não vê | endereco-por-cep |
| 2026-12-29 | Busca por raio ordenada do mais recente para o mais antigo, com a distância em cada anúncio | Ordenar por distância | Mesma paginação por cursor e anúncio novo no topo em troca de o mais perto poder não vir primeiro | busca-por-raio |
| 2026-12-29 | Ponto de partida aproximado em cookie de sessão; a URL da página leva só o raio | Ponto na URL, ou guardado na conta | Link compartilhado não revela onde a pessoa está em troca de quem o abre precisar informar o próprio local | busca-por-raio |
| 2026-12-29 | O Next envia o ponto aproximado à API nos parâmetros do `GET` da lista e do detalhe | `POST` com o ponto no corpo | Um só endpoint por leitura em troca de o proxy da `deploy-producao` não poder registrar os parâmetros em log | busca-por-raio |
| 2026-12-29 | Visitante consulta CEP em endpoint próprio, só na tabela local, sem conta e sem limite | Abrir a consulta de quem publica, com ViaCEP e limite por IP | Busca sem conta e IP protegido no ViaCEP em troca de CEP fora da tabela não servir e de consulta sem freio; reavaliar em `deploy-producao` | busca-por-raio |
| 2026-12-29 | Índice GiST sobre `localizacao_aproximada` convertida para `geography`, sem mudar a coluna | Trocar o tipo da coluna, ou filtrar em graus | Distância em metros sem migrar dados em troca de toda consulta precisar repetir a mesma conversão para usar o índice | busca-por-raio |
| 2026-12-30 | Desfecho e data de encerramento em duas colunas do anúncio, com a coerência cobrada pelo banco | Tabela com todas as mudanças de estado, ou calcular pela auditoria | Consulta simples e taxa de reencontro que dura mais que os 6 meses da auditoria em troca de não guardar o histórico de estados | gerir-anuncio |
| 2026-12-30 | Encerramento definitivo, com a consequência escrita antes do botão | Reabrir por 24 horas, ou sempre | Ciclo de vida simples e taxa que não muda depois em troca de um toque errado custar outra publicação e uma vaga | gerir-anuncio |
| 2026-12-30 | Link público de anúncio encerrado responde como qualquer indisponível, até para o anunciante | Dizer que foi encerrado e com que desfecho | Nada revelado sobre quem saiu do ar em troca de quem recebeu o link não saber que o pet voltou; reavaliar depois do MVP | gerir-anuncio |
| 2026-12-30 | Encerrar exige o aceite atual dos termos, como editar | Permitir sem o aceite | Uma regra só para a conta em troca de quem recusa termos novos não conseguir tirar o anúncio do ar; reavaliar em `conta-e-privacidade` | gerir-anuncio |
| 2026-12-31 | Pedidos de contato em tabela própria do módulo `contato`, um por conta e anúncio, além da auditoria | Usar só a auditoria, ou um contador à parte para o limite | Cada dado com uma função e um prazo em troca de duas gravações na mesma transação | contato-auditoria |
| 2026-12-31 | Limites de contato em janelas corridas de 24 horas e 30 dias | Dia do calendário de Brasília | Ninguém dobra o limite à meia-noite em troca de a próxima vaga ter hora quebrada | contato-auditoria |
| 2026-12-31 | Contato só enquanto o anúncio está Ativo, também para quem já o tinha liberado | Rever depois do encerramento | Quem encerra para de ser achado em troca de quem não salvou o número perdê-lo | contato-auditoria |
| 2026-12-31 | Quem pediu aparece com o nome atual da conta, ou "Conta excluída" | Gravar o nome no momento do pedido | Nenhuma cópia de dado pessoal em troca de uma pessoa poder trocar de nome depois do pedido | contato-auditoria |
| 2026-12-31 | O web consulta a contagem de pedidos no `contato` e a junta a "Meus anúncios" | Contador gravado no anúncio, ou a lista no nível 4 | Níveis respeitados e lista que funciona sem a contagem em troca de uma chamada a mais | contato-auditoria |
| 2026-12-31 | Contatos dos exemplos com DDD 00, que não existe | Manter números com DDD válido | Fluxo demonstrável sem escrever a um desconhecido em troca de os exemplos fugirem da regra da publicação | contato-auditoria |
| 2026-12-31 | Edição com foto nova devolve o anúncio a Em análise | Manter no ar só com as fotos já aprovadas | Uma regra só em troca de um anúncio visível sair do ar enquanto a foto nova espera | moderacao-fotos |
| 2026-12-31 | Worker da fila em processo separado, com a mesma imagem da API | Worker dentro do processo da API | Falha ou pico nas tarefas não afeta quem navega em troca de mais memória e mais um serviço a vigiar | moderacao-fotos |
| 2026-12-31 | Foto retida ou coberta pelo sim ou não da OpenAI em cada categoria | Nota mínima por categoria no `.env` | Nada a calibrar em troca de não poder ser mais nem menos rígido | moderacao-fotos |
| 2026-12-31 | Fila do administrador só com fotos retidas e verificações com mais de 10 minutos | Tudo o que está Em análise | Só aparece o que precisa de decisão em troca de um anúncio preso levar 10 minutos para ser visto | moderacao-fotos |
| 2026-12-31 | O anunciante só sabe que o anúncio está em análise, mesmo com foto retida | Apontar a foto e sugerir a troca | Nenhuma pista a quem testa o filtro em troca de quem foi retido por engano esperar o administrador | moderacao-fotos |
| 2026-12-31 | Simulador da OpenAI no Compose, usado em desenvolvimento, E2E e CI | Chave real obrigatória fora dos testes | Todo ambiente usa o mesmo caminho, sem chave, em troca de mais um serviço e de a resposta real só ser conferida à parte | moderacao-fotos |
| 2026-12-31 | Foto retida continua no bucket público, em endereço sorteado | Bucket privado até a aprovação | Publicação e edição sem mudança em troca de quem enviou a foto poder espalhar o endereço; reavaliar em `deploy-producao` | moderacao-fotos |
