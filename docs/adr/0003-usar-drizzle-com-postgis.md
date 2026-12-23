# ADR-0003: Usar Drizzle com PostGIS para persistência e consultas geográficas

| Campo | Valor |
|---|---|
| Status | **Aceito** |
| Data | 2026-12-23 |
| Feature | Concepção do produto ([`docs/produto/descoberta.md`](../produto/descoberta.md)) |
| Etapa em que surgiu | 01 Descoberta |
| Decisores | Alisson |
| Reversibilidade | **Baixa**: trocar o ORM exige reescrever o acesso a dados de todos os módulos |

## Contexto e problema

O filtro por raio e os alertas por raio são o centro do produto. O filtro pergunta "quais anúncios estão perto deste ponto?", e o alerta faz a pergunta inversa: "quais raios contêm este ponto?". O banco já é o PostgreSQL. É preciso escolher como calcular proximidade e com qual ferramenta escrever consultas e migrations em TypeScript.

## Forças em jogo

- **F1:** consultas geográficas indexadas, com tipos e sem contornos.
- **F2:** migrations versionadas e legíveis.
- **F3:** integração simples com o NestJS.
- **F4:** aprendizado de SQL e de modelagem.

## Opções consideradas

### Opção A: Drizzle com PostGIS

- **Prós:** coluna de ponto e índice GiST declarados no esquema; migration gerada em SQL; aceita migration SQL manual para criar a extensão.
- **Contras:** sem módulo oficial do NestJS; exige pensar em SQL.
- **Custo e complexidade:** um provedor próprio no NestJS e um banco com PostGIS em todos os ambientes.
- **Venceria se:** houver consulta geográfica e vontade de dominar SQL.

### Opção B: Prisma com PostGIS

- **Prós:** esquema muito legível; ferramentas maduras.
- **Contras:** a documentação da versão 7 declara que não há suporte a PostGIS: a coluna fica `Unsupported` e o modelo perde `create` e `update`.
- **Custo e complexidade:** baixo no CRUD, alto justamente no centro do produto.
- **Venceria se:** o domínio fosse só CRUD.

### Opção C: TypeORM, ou cálculo de distância sem extensão

- **Prós:** o TypeORM tem módulo oficial do NestJS e colunas espaciais; o cálculo direto (haversine) dispensa extensão e bastaria no volume do MVP.
- **Contras:** consultas complexas com tipagem mais fraca; sem extensão não há índice espacial.
- **Custo e complexidade:** o menor no começo.
- **Venceria se:** o time já dominasse TypeORM ou o filtro fosse secundário.

### Comparação

| Força | A: Drizzle + PostGIS | B: Prisma + PostGIS | C: TypeORM ou haversine |
|---|---|---|---|
| F1 geográfico | ✅ | ❌ | ⚠️ |
| F2 migrations | ✅ | ✅ | ⚠️ |
| F3 NestJS | ⚠️ | ⚠️ | ✅ |
| F4 aprendizado | ✅ | ⚠️ | ⚠️ |

## Decisão

Opção A. O motivo decisivo é F1: a consulta mais importante do produto fica tipada e indexada, sem SQL à margem do ORM.

## Tradeoffs aceitos

- O PostGIS é mais do que o volume do MVP exige; ele entra pela busca inversa dos alertas e pelo aprendizado.
- Abrimos mão da integração oficial do TypeORM com o NestJS.

## Consequências

- **Positivas:** distância em metros e índice espacial desde a primeira versão.
- **Negativas e riscos:** o banco de produção precisa aceitar a extensão → **mitigação:** usar a mesma imagem com PostGIS em desenvolvimento, CI e produção.
- **O que muda no código ou no processo:** cada módulo declara as próprias tabelas, e só ele as consulta.

## Gatilhos de revisão

- Falta de recurso do Drizzle que obrigue a escrever SQL manual em mais de um terço das consultas.
- O produto deixar de ter busca por proximidade.

## Como validar

Teste de integração do filtro com pontos conhecidos dentro e fora do raio, e `EXPLAIN` mostrando o uso do índice espacial com volume de dados simulado.

## Para aprender

- **Conceito-chave:** índice espacial (GiST) × varredura com cálculo de distância.
- **Padrão ou princípio relacionado:** query builder próximo do SQL × ORM que abstrai o banco.
- **Pergunta de entrevista que esta decisão responde:** "Como você implementaria uma busca de itens próximos?"
- **Leitura:** [guia de ponto geográfico do Drizzle](https://orm.drizzle.team/docs/guides/postgis-geometry-point).

## Referências

- [Prisma e PostGIS](https://www.prisma.io/docs/orm/v7/prisma-client/using-raw-sql/safeql)
- [Colunas espaciais no TypeORM](https://github.com/typeorm/typeorm/blob/master/apps/website/docs/drivers/postgres.md)
