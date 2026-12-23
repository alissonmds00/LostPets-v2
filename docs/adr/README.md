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
