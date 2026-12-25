import type { Localizacao } from '@lost-pets/contracts';
import { sql, type SQL } from 'drizzle-orm';
import { aproximar } from '../localizacao/index.js';

/** O que vai para a coluna: só o ponto aproximado (ADR-0002). O Drizzle não manda o SRID, e a coluna o exige. */
export function pontoAproximado(recebida: Localizacao): SQL {
  const { latitude, longitude } = aproximar(recebida);
  return sql`ST_SetSRID(ST_MakePoint(${longitude}::float8, ${latitude}::float8), 4326)`;
}
