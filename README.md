# Lost Pets

<!-- sd:inicio:resumo -->
Aplicação web para divulgar pets perdidos, encontrados e para doação.

Quem perde ou encontra um pet precisa falar rápido com a pessoa certa, perto dali. O Lost Pets mostra os anúncios mais próximos e libera o contato a quem está autenticado, sem expor a localização exata de ninguém. É um projeto de portfólio.
<!-- sd:fim:resumo -->

## Funcionalidades
<!-- sd:inicio:funcionalidades -->
Planejadas para o MVP (nenhuma está pronta ainda):

- Consultar anúncios sem criar conta e filtrar por distância
- Publicar com fotos, usando a localização do aparelho ou o CEP
- Obter o contato do anunciante, com limite de uso e auditoria
- Denunciar anúncios e usuários, com moderação de fotos
- Instalar no celular e receber alertas de novos anúncios na região
- Excluir a conta, com regras de retenção claras
<!-- sd:fim:funcionalidades -->

## Arquitetura
<!-- sd:inicio:arquitetura -->
Monólito modular: uma aplicação web em Next.js conversa com uma API em NestJS, dividida em sete módulos de domínio com dependência em um só sentido. Os dados ficam no PostgreSQL, e tarefas demoradas passam por uma fila.

Stack planejada: NestJS 12 · Next.js 16 e Tailwind 4 · PostgreSQL 18 com PostGIS, Drizzle, Redis com BullMQ · Docker Compose.
As decisões, as alternativas consideradas e os tradeoffs estão em [`docs/adr/`](docs/adr/README.md).
<!-- sd:fim:arquitetura -->

## Como rodar
<!-- sd:inicio:rodar -->
Ainda não há código para executar. As instruções chegam com a primeira feature, `listagem-publica`.

TODO(verificar): pré-requisitos, comandos e URL.
<!-- sd:fim:rodar -->

## Testes
<!-- sd:inicio:testes -->
TODO(verificar): comandos de teste, a partir da primeira feature.

A estratégia de testes (o que é coberto e em que nível) está no `CLAUDE.md`, seção "Política de testes".
<!-- sd:fim:testes -->

## Estrutura
<!-- sd:inicio:estrutura -->
```text
docs/
  produto/    descoberta e roadmap
  adr/        decisões de arquitetura
  specs/      uma pasta por feature
  workflow/   guia, moldes e modelos
GLOSSARY.md   termos do domínio
PRODUCT.md    contexto de produto e design
```
<!-- sd:fim:estrutura -->

## Como contribuir
<!-- sd:inicio:contribuir -->
O desenvolvimento segue o workflow descrito em [`docs/workflow/GUIA.md`](docs/workflow/GUIA.md), com commits no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/).
<!-- sd:fim:contribuir -->

## Status
<!-- sd:inicio:status -->
Em andamento: `listagem-publica`, a primeira feature do [roadmap](docs/produto/roadmap.md). A [descoberta](docs/specs/listagem-publica/descoberta.md) está concluída, e o próximo passo é a spec.
<!-- sd:fim:status -->
