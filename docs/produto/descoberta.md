# Lost Pets: descoberta do produto

Concluída em 2026-12-23. Os termos seguem o [GLOSSARY.md](../../GLOSSARY.md). A ordem de entrega está no [roadmap](roadmap.md).

Em caso de conflito, este documento e os ADRs valem mais que [`LostPets.md`](../../LostPets.md) e que os prompts de [`docs/guia/`](../guia/Lost-Pets-Prompts.md).

## 1. Visão

Quem perde ou encontra um pet precisa falar rápido com a pessoa certa, perto dali. O Lost Pets reúne anúncios de pets perdidos, encontrados e para doação, mostra os mais próximos e libera o contato a quem está autenticado.

> Do avistamento ao contato em poucos toques, sem expor a casa de ninguém.

- **Natureza:** projeto de portfólio, desenvolvedor solo, demo pública que aceita cadastro real depois da abertura.
- **Custo:** até R$ 50 por mês, mais o domínio.
- **Alcance:** Brasil, somente em pt-BR.

### Usuários

| Perfil | Situação | Precisa de |
|---|---|---|
| Quem perdeu ou encontrou (principal) | na rua, celular em uma mão, sol, 4G, nervoso | publicar e achar contato rápido |
| Quem quer adotar (secundário) | em casa, com calma | comparar anúncios de Doação |
| Administrador | o próprio desenvolvedor | decidir denúncias e fotos retidas |

### Métricas de sucesso

1. **Taxa de reencontro:** percentual de anúncios de Perdido ou Encontrado encerrados como Reencontrado em até 30 dias.
2. **Publicar um anúncio pelo celular em menos de 2 minutos**, verificável em teste.

## 2. Escopo

**Dentro do MVP:** listagem e detalhe públicos, conta, publicar, editar e encerrar anúncio, contato com auditoria, busca por raio, moderação e denúncia, PWA instalável, avisos e alertas, expiração, exclusão de conta.

**Fora do MVP:** chat interno, cruzamento automático entre perdidos e encontrados, reconhecimento por imagem, contas de ONG, triagem de adotantes, recompensa ou pagamento, comentários, mapa com local exato, app nativo, outros idiomas, tema escuro, e-mail, tela de gestão de papéis.

## 3. Requisitos funcionais

### Consulta
- **RF-01** Visitante vê a lista e o detalhe de anúncios Ativos. A resposta nunca contém o contato.
- **RF-02** Visitante filtra por raio de 2, 5, 10, 25 ou 50 km (padrão 10), a partir do aparelho ou de um CEP.
- **RF-03** O link de um anúncio exibe foto e título ao ser compartilhado.

### Conta
- **RF-04** A conta nasce somente pelo login com Google. Não há cadastro manual.
- **RF-05** Já autenticado, o usuário pode definir uma senha no perfil e passar a entrar com e-mail e senha. Se esquecer, entra com o Google e define outra.
- **RF-06** No primeiro acesso, a pessoa aceita os termos e declara ter 18 anos ou mais. Uma versão nova dos termos pede novo aceite.
- **RF-07** Com `whitelist=true` no `.env`, só administradores entram. Uma pessoa nova tem a conta registrada e vê que o acesso ainda está fechado. Entra com a `deploy-producao`; até lá, o sistema roda só localmente e não tem essa trava.
- **RF-08** O papel de administrador é concedido direto no banco de dados.

### Anúncio
- **RF-09** Usuário publica anúncio de Perdido, Encontrado ou Doação com 1 a 5 fotos, contato e localização.
- **RF-10** A localização vem do aparelho ou de endereço com ajuda do ViaCEP. Se o ViaCEP falhar, o preenchimento é manual. O número da casa nunca é pedido.
- **RF-11** O sistema grava só a localização aproximada (cerca de 1 km). A página mostra bairro, cidade, distância aproximada e o ponto de referência opcional.
- **RF-12** O navegador reduz as fotos antes do envio. O servidor aceita JPEG, PNG e WebP de até 3 MB e remove os metadados.
- **RF-13** O anunciante edita, encerra com desfecho e renova os próprios anúncios.
- **RF-14** Cada usuário publica até 5 anúncios a cada 30 dias.

### Contato
- **RF-15** Usuário autenticado pede o contato de um anúncio Ativo e recebe na hora nome e WhatsApp, com alerta sobre o golpe do falso resgate. O anunciante recebe o alerta dele junto da lista de quem pediu.
- **RF-16** Limite de 5 anúncios distintos por dia e 20 a cada 30 dias. Rever um contato já liberado não conta.
- **RF-17** O anunciante vê quem pediu o seu contato: primeiro nome e data.

### Moderação e denúncia
- **RF-18** Toda foto passa pela API de moderação da OpenAI. Conteúdo sexual ou autolesão retém o anúncio; violência cobre a foto com "toque para ver", porque pet ferido é uso legítimo.
- **RF-19** Se a verificação falhar ou demorar, o anúncio fica Em análise. O administrador pode liberar, e o sistema tenta de novo sozinho; vale o que resolver primeiro.
- **RF-20** Usuário denuncia um anúncio ou outro usuário. Três denúncias de usuários diferentes levam o anúncio para Em análise.
- **RF-21** O administrador libera ou suspende o anúncio e pode suspender a conta, com efeito imediato.

### Avisos e alertas
- **RF-22** Todo aviso aparece na lista de avisos do app e, se permitido, também por web push.
- **RF-23** Usuário cria até 3 alertas com local aproximado e raio. A permissão de push só é pedida nesse momento e pode ser desligada.
- **RF-24** No iPhone, a tela de alerta ensina a instalar o app, porque o push só funciona na tela inicial (iOS 16.4 ou superior).

### Auditoria e privacidade
- **RF-25** São auditados: pedido de contato (inclusive negado), publicação, edição, encerramento, denúncia, decisão do administrador, login e falha, consentimentos, exclusão de conta e consulta à área restrita. Visualizações não.
- **RF-26** A auditoria dura 6 meses. O administrador vê tudo.
- **RF-27** A exclusão de conta segue o [ADR-0004](../adr/0004-excluir-conta-com-retencao-restrita.md), e a regra consta nos termos de aceite.
- **RF-28** Fotos e contato são apagados 90 dias após encerrar ou expirar. Restam tipo, cidade, datas e desfecho.

## 4. Ciclo de vida do anúncio

| Estado | Entra quando | Visível | Sai para |
|---|---|---|---|
| Em análise | foto pendente ou retida, ou 3 denúncias | não | Ativo, Encerrado, Suspenso |
| Ativo | verificação aprovada, liberação ou renovação | sim | Em análise, Encerrado, Expirado, Suspenso |
| Encerrado | anunciante informa Reencontrado, Adotado ou Outro | não | fim |
| Expirado | 60 dias sem renovação, com aviso 7 dias antes | não | Ativo, por renovação |
| Suspenso | decisão do administrador | não | Ativo, por nova decisão |

"Denunciado" não é estado: um anúncio denunciado pode continuar Ativo.

### Exclusão de conta

| Momento | O que acontece |
|---|---|
| Pedido | conta desativada e anúncios ocultos; a pessoa pode desistir |
| Dia 7 | perfil, anúncios, fotos e alertas apagados; nome, e-mail e auditoria em área restrita |
| 6 meses depois | tudo o que restou é apagado |
| Denúncia em qualquer momento | contagem suspensa, provas preservadas e decisão em até 30 dias |

## 5. Requisitos não funcionais

- **Desempenho:** conteúdo principal em até 2,5 s no 4G; lista em até 300 ms (p95) com 10 mil anúncios.
- **Acessibilidade:** WCAG 2.2 AA.
- **Segurança:** sessão revogável na hora; contato, coordenada recebida e dado pessoal fora dos logs.
- **Configuração:** limites de contato, publicação e tamanho de foto vêm do `.env`.
- **Disponibilidade:** sem promessa, por ser um só servidor. Backup diário guardado por 14 dias.
- **Degradação:** quedas do ViaCEP, da OpenAI ou do Redis não impedem enviar nem consultar anúncios; sem OpenAI ou Redis, o anúncio novo espera em Em análise.

## 6. Arquitetura

| Tema | Decisão |
|---|---|
| Repositório | monorepo pnpm: `apps/web`, `apps/api`, `packages/contracts` |
| Web e API | subdomínios separados; páginas públicas montadas no servidor |
| Dados | PostgreSQL com PostGIS e Drizzle ([ADR-0003](../adr/0003-usar-drizzle-com-postgis.md)) |
| Geocodificação | tabela própria de CEP, dados do IBGE ([ADR-0001](../adr/0001-geocodificar-cep-com-tabela-propria-do-ibge.md)) |
| Localização | só o ponto aproximado ([ADR-0002](../adr/0002-gravar-somente-localizacao-aproximada.md)) |
| Integração | chamada direta em um sentido, BullMQ com Redis e reconciliação ([ADR-0005](../adr/0005-integrar-modulos-por-chamada-direta-e-fila-com-reconciliacao.md)) |
| Autenticação | Better Auth, Google, sessão no PostgreSQL |
| Fotos | envio pela API; Cloudflare R2 em produção, LocalStack 4.12 em desenvolvimento e CI |
| Deploy | um VPS com Docker Compose, HTTPS automático, publicação pelo GitHub Actions |
| Observabilidade | logs estruturados com código por requisição, verificação de saúde, monitor externo |

As demais decisões estão no [registro leve](../adr/README.md#registro-leve).

### Módulos

| Nível | Módulo | Responsabilidade |
|---|---|---|
| 4 | `contato` | pedidos de contato e limites |
| 4 | `moderacao` | denúncias, verificação de fotos, decisões |
| 3 | `alertas` | alertas, avisos e push |
| 2 | `anuncios` | anúncio, fotos, ciclo de vida, busca |
| 1 | `identidade` | conta, sessão, consentimento, exclusão |
| 0 | `localizacao` | ViaCEP, tabela de CEP, arredondamento |
| 0 | `auditoria` | registros imutáveis |

Um módulo só chama a interface pública dos níveis abaixo e nunca lê tabelas alheias. No sentido contrário, cria uma tarefa na fila. O lint verifica a regra na CI.

## 7. Contexto de design

- **Tipo de interface:** ferramenta, na web. A lista de anúncios é a página inicial.
- **Personalidade:** direto, sereno e solidário.
- **Tom de voz:** frases curtas, em "você", com verbo no botão ("Ver contato"). Sem drama e sem diminutivos. O erro diz o que fazer em seguida.
- **Direção visual: cartaz de rua.** Foto enorme, uma palavra forte (PERDIDO, ENCONTRADO, DOAÇÃO), fundo claro como papel, letras pesadas e uma cor chapada por tipo. Nos formulários, a disciplina de uma sinalização pública: grade rígida e pouco enfeite.
- **Referências:** cartaz de pet perdido (entendido em 2 segundos); GOV.UK (uma pergunta por tela, texto sem enfeite); Airbnb (a foto conduz a lista, local aproximado).
- **Não deve parecer:** pet shop infantil; rede social com curtidas; classificado poluído; visual genérico de IA (gradiente roxo, vidro fosco, emoji como ícone).
- **Tema e dispositivos:** só claro; celular primeiro (390 px), depois desktop (1440 px).
- **Densidade:** baixa na publicação, média na lista.
- **Acessibilidade:** botões principais de pelo menos 44 px; tipo do anúncio com texto além da cor; descrição das fotos montada com os dados do anúncio.
- **Animação:** mínima e funcional, respeitando quem pede menos movimento.
- **Marca:** sem logo; o nome em texto basta.

## 8. Pendências

| Pendência | Resolver em |
|---|---|
| Preço do servidor com memória suficiente para PostgreSQL, Redis, API e web | `deploy-producao` |
| Contas de quem se registra durante o acesso restrito: apagar a pedido, manualmente, até existir a exclusão | `deploy-producao` |
| Fotos HEIC e localização no iPhone: testar em aparelho real, que exige HTTPS | `deploy-producao` |
| Tirar os anúncios do ar antes de apagar a conta, e limpar fotos soltas no armazenamento | `conta-e-privacidade` |
| Formato e precisão dos arquivos do CNEFE 2022 | `endereco-por-cep` |
| Prompts do guia: usam caminhos `.scratch/`, mas o tracker é o GitHub Issues; o de `autenticacao` ainda cita cadastro comum | início de cada feature |
| Revisão jurídica dos termos e da retenção, se virar serviço real | antes de divulgar |
