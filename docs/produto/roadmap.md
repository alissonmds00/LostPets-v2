# Lost Pets: roadmap

Cada feature é uma fatia vertical que passa pelos moldes 01 a 08 do [guia](../workflow/GUIA.md). Os requisitos (RF) estão na [descoberta](descoberta.md).

**Status:** `a fazer` · `em andamento` · `concluída` · `adiada`

## Marco 1: vitrine no ar

| # | Slug | O que entrega | Requisitos | Depende de | Status |
|---|---|---|---|---|---|
| 1 | `listagem-publica` | Esqueleto ponta a ponta: monorepo, Docker Compose com PostGIS, migrations, CI, lista e detalhe com dados de exemplo | RF-01, RF-03 | nenhuma | concluída |
| 2 | `deploy-producao` | Servidor, HTTPS, publicação automática, backup, logs, monitor e acesso restrito | RF-07, requisitos não funcionais | 1, 3 | adiada |

**Adiamento (2026-12-23):** o sistema roda só localmente por enquanto. A `deploy-producao` precisa estar concluída antes da abertura do cadastro.

## Marco 2: publicar e encontrar

| # | Slug | O que entrega | Requisitos | Depende de | Status |
|---|---|---|---|---|---|
| 3 | `autenticacao` | Login com Google, senha no perfil, termos, papel de administrador e primeiros registros de auditoria | RF-04 a RF-06, RF-08, RF-25 | 1 | concluída |
| 4 | `publicar-pet` | Anúncio com fotos, contato e localização do aparelho, e edição do próprio anúncio | RF-09, RF-11 a RF-14 (do RF-13, só editar) | 3 | concluída |
| 5 | `endereco-por-cep` | ViaCEP, tabela de CEP do IBGE e preenchimento manual | RF-10 | 4 | concluída |
| 6 | `busca-por-raio` | Filtro por distância, inclusive para visitantes | RF-02 | 5 | concluída |
| 7 | `gerir-anuncio` | Meus anúncios e encerrar com desfecho | RF-13 | 4 | concluída |

## Marco 3: contato seguro

| # | Slug | O que entrega | Requisitos | Depende de | Status |
|---|---|---|---|---|---|
| 8 | `contato-auditoria` | Ver contato, limites e quem pediu | RF-15 a RF-17, RF-25 | 4 | concluída |
| 9 | `moderacao-fotos` | Redis e BullMQ, verificação pela OpenAI, reconciliação e fila do administrador | RF-18, RF-19, RF-21 (só liberar e suspender o anúncio) | 4 | em andamento |
| 10 | `denuncias` | Denunciar anúncio ou usuário, suspender a conta e devolver ao ar um anúncio Suspenso | RF-20, RF-21 | 8, 9 | a fazer |

## Marco 4: avisos

| # | Slug | O que entrega | Requisitos | Depende de | Status |
|---|---|---|---|---|---|
| 11 | `pwa-instalavel` | Instalar na tela inicial e abrir sem conexão | RF-24 | 1 | a fazer |
| 12 | `avisos-push` | Lista de avisos e web push | RF-22 | 9, 11 | a fazer |
| 13 | `alertas-por-raio` | Ser avisado de novos anúncios na região | RF-23, RF-24 | 6, 12 | a fazer |
| 14 | `expiracao-anuncio` | Expirar, avisar antes e renovar | RF-13, RF-22 | 7, 12 | a fazer |

## Marco 5: abertura

| # | Slug | O que entrega | Requisitos | Depende de | Status |
|---|---|---|---|---|---|
| 15 | `conta-e-privacidade` | Exclusão com carência, retenção restrita e limpezas agendadas | RF-26 a RF-28 | 10, 14 | a fazer |

**Abertura do cadastro:** com o Marco 5 e a `deploy-producao` concluídos, mude `whitelist` para `false` em produção. Até lá, só administradores entram, e o público vê os dados de exemplo.

## Depois do MVP

Sem ordem definida: tema escuro, cartaz para imprimir, cruzamento entre perdidos e encontrados, contas de ONG, tela de gestão de papéis.
