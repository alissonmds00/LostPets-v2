// O mesmo formato de cursor das listas de anúncios: `<momento>_<id>` em base64url.
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { pedidoDeContato } from './esquema.js';

/** `pedidoEm` é ISO 8601 em UTC, em texto: o `Date` do JavaScript perderia os microssegundos. */
export interface Posicao {
  pedidoEm: string;
  id: string;
}

const SEPARADOR = '_';

// O PostgreSQL não tem o ano 0.
const posicaoSchema = z.tuple([z.iso.datetime().refine((instante) => !instante.startsWith('0000')), z.uuid()]);

export const codificarCursor = ({ pedidoEm, id }: Posicao): string =>
  Buffer.from(`${pedidoEm}${SEPARADOR}${id}`).toString('base64url');

export const cursorSchema = z.base64url().transform((cursor, contexto): Posicao => {
  const posicao = posicaoSchema.safeParse(Buffer.from(cursor, 'base64url').toString().split(SEPARADOR));
  if (!posicao.success) {
    contexto.addIssue({ code: 'custom', message: 'cursor em formato inválido' });
    return z.NEVER;
  }
  const [pedidoEm, id] = posicao.data;
  return { pedidoEm, id };
});

export const pedidoEmExato = sql<string>`to_char(${pedidoDeContato.pedidoEm} at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`;

/** O que vem depois da posição, do mais recente para o mais antigo. Um pedido novo entra antes dela. */
export const depoisDaPosicao = ({ pedidoEm, id }: Posicao) =>
  sql`(${pedidoDeContato.pedidoEm}, ${pedidoDeContato.id}) < (${pedidoEm}::timestamptz, ${id}::uuid)`;
