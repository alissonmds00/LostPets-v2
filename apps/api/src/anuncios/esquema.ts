import type { Especie, Porte, Sexo, Tipo } from '@lost-pets/contracts';
import { sql } from 'drizzle-orm';
import { date, geometry, index, pgTable, smallint, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/** Só `ativo` é visível ao público. */
export type Estado = 'em_analise' | 'ativo' | 'encerrado' | 'expirado' | 'suspenso';

const id = () =>
  uuid()
    .primaryKey()
    .default(sql`uuidv7()`);

// As regras de domínio (obrigatórios, tamanhos, valores e quantidades) entram na migration 0001.
export const anuncio = pgTable(
  'anuncio',
  {
    id: id(),
    tipo: text().$type<Tipo>(),
    estado: text().$type<Estado>(),
    titulo: text(),
    descricao: text(),
    especie: text().$type<Especie>(),
    nome: text(),
    sexo: text().$type<Sexo>(),
    porte: text().$type<Porte>(),
    cor: text(),
    pontoDeReferencia: text('ponto_de_referencia'),
    bairro: text(),
    cidade: text(),
    uf: text(),
    /** Nunca o ponto exato (ADR-0002). O drizzle-kit omite o SRID; a migration o traz escrito à mão. */
    localizacaoAproximada: geometry('localizacao_aproximada', { type: 'point', mode: 'xy', srid: 4326 }),
    dataDoOcorrido: date('data_do_ocorrido', { mode: 'string' }),
    publicadoEm: timestamp('publicado_em', { withTimezone: true }),
  },
  // `nullsFirst` é a ordem do `ORDER BY ... DESC`; sem ela, o PostgreSQL não usa o índice.
  (t) => [
    index('anuncio_lista_idx')
      .on(t.publicadoEm.desc().nullsFirst(), t.id.desc().nullsFirst())
      .where(sql`${t.estado} = 'ativo'`),
    index('anuncio_lista_por_tipo_idx')
      .on(t.tipo, t.publicadoEm.desc().nullsFirst(), t.id.desc().nullsFirst())
      .where(sql`${t.estado} = 'ativo'`),
  ],
);

export const anuncioFoto = pgTable(
  'anuncio_foto',
  {
    id: id(),
    anuncioId: uuid('anuncio_id')
      .notNull()
      .references(() => anuncio.id),
    ordem: smallint(),
    /** Chave no bucket; a URL pública é montada na leitura. */
    chave: text(),
  },
  (t) => [index('anuncio_foto_ordem_idx').on(t.anuncioId, t.ordem)],
);

/** À parte de `anuncio`: nenhuma consulta pública toca esta tabela (CA-09). */
export const anuncioContato = pgTable('anuncio_contato', {
  id: id(),
  anuncioId: uuid('anuncio_id')
    .notNull()
    .references(() => anuncio.id),
  nome: text(),
  whatsapp: text(),
});
