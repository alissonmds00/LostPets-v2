# <Nome do projeto>

<!-- sd:inicio:resumo -->
<O que é, em uma frase. Para quem e qual problema resolve, em mais uma ou duas.>
<!-- sd:fim:resumo -->

## Funcionalidades
<!-- sd:inicio:funcionalidades -->
- <Capacidade principal, do ponto de vista do usuário (derivada dos requisitos)>
<!-- sd:fim:funcionalidades -->

## Arquitetura
<!-- sd:inicio:arquitetura -->
<Um parágrafo: componentes principais e como conversam.>

Stack: <backend> · <frontend> · <banco> · <execução>.
As decisões, as alternativas consideradas e os tradeoffs estão em [`docs/adr/`](docs/adr/README.md).
<!-- sd:fim:arquitetura -->

## Como rodar
<!-- sd:inicio:rodar -->
**Pré-requisitos:** <ex.: Docker 24+, Node 20+, Go 1.23+>

```bash
<clonar, configurar o .env a partir do .env.example e subir>
```

A aplicação fica em <URL>.
<!-- sd:fim:rodar -->

## Testes
<!-- sd:inicio:testes -->
```bash
<comando de testes de integração>
<comando de E2E>
```

A estratégia de testes (o que é coberto e em que nível) está no `CLAUDE.md`, seção "Política de testes".
<!-- sd:fim:testes -->

## Estrutura
<!-- sd:inicio:estrutura -->
```text
<árvore resumida das pastas principais>
```
<!-- sd:fim:estrutura -->

## Como contribuir
<!-- sd:inicio:contribuir -->
O desenvolvimento segue o workflow descrito em [`docs/workflow/GUIA.md`](docs/workflow/GUIA.md), com commits no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/).
<!-- sd:fim:contribuir -->

## Status
<!-- sd:inicio:status -->
<Em desenvolvimento · features concluídas · próximos passos>
<!-- sd:fim:status -->
