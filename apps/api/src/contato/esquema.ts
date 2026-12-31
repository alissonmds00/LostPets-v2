import { sql } from 'drizzle-orm';
import { index, pgTable, timestamp, unique, uuid } from 'drizzle-orm/pg-core';

// As tabelas são de outros módulos, e nada aqui as lê: estes recortes, não exportados, só declaram as chaves
// estrangeiras.
const anuncio = pgTable('anuncio', { id: uuid().primaryKey() });
const conta = pgTable('conta', { id: uuid().primaryKey() });

/** Sem nome nem número: o contato é sempre lido do anúncio, atual. */
export const pedidoDeContato = pgTable(
  'pedido_de_contato',
  {
    id: uuid()
      .primaryKey()
      .default(sql`uuidv7()`),
    anuncioId: uuid('anuncio_id')
      .notNull()
      .references(() => anuncio.id),
    /** Vazio depois que a conta é apagada: o pedido continua na lista e na contagem. */
    contaId: uuid('conta_id').references(() => conta.id, { onDelete: 'set null' }),
    /** Do relógio da API. */
    pedidoEm: timestamp('pedido_em', { withTimezone: true }).notNull(),
  },
  (t) => [
    // Um por conta e anúncio (CA-89).
    unique('pedido_de_contato_unico').on(t.contaId, t.anuncioId),
    // Para o limite por conta.
    index('pedido_de_contato_conta_idx').on(t.contaId, t.pedidoEm),
    // Para a lista e a contagem, na ordem em que a lista sai.
    index('pedido_de_contato_anuncio_idx').on(
      t.anuncioId,
      t.pedidoEm.desc().nullsFirst(),
      t.id.desc().nullsFirst(),
    ),
  ],
);
