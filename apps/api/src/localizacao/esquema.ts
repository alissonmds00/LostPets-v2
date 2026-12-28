import { geometry, index, pgTable, primaryKey, text } from 'drizzle-orm/pg-core';

// O drizzle-kit omite o SRID do ponto; a migration o traz escrito à mão.
const ponto = () => geometry({ type: 'point', mode: 'xy', srid: 4326 }).notNull();

/** Gerada do CNEFE 2022 por `scripts/cep/gerar.ts` e gravada por `carregar.ts`. Só este módulo a conhece (ADR-0001). */
export const cep = pgTable(
  'cep',
  { cep: text().primaryKey(), uf: text().notNull(), cidade: text().notNull(), ponto: ponto() },
  // Para o CEP mais próximo de um ponto.
  (t) => [index('cep_ponto_idx').using('gist', t.ponto)],
);

/** O centro de cada cidade, dos mesmos dados. */
export const centroDaCidade = pgTable(
  'centro_da_cidade',
  { uf: text().notNull(), cidade: text().notNull(), ponto: ponto() },
  (t) => [primaryKey({ columns: [t.uf, t.cidade] })],
);
