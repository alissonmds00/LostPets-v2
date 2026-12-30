import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { anuncio } from './esquema.js';

/** Posição do último item de uma parte: a seguinte começa logo depois dela. */
export interface Posicao {
  /** ISO 8601 em UTC, em texto: o `Date` do JavaScript perderia os microssegundos. */
  publicadoEm: string;
  id: string;
}

const SEPARADOR = '_';

const posicaoSchema = z.tuple([
  // O PostgreSQL não tem o ano 0.
  z.iso.datetime().refine((instante) => !instante.startsWith('0000')),
  z.uuid(),
]);

/** `<publicadoEm>_<id>` em base64url. Não é assinado: só carrega dados públicos. */
export function codificarCursor({ publicadoEm, id }: Posicao): string {
  return Buffer.from(`${publicadoEm}${SEPARADOR}${id}`).toString('base64url');
}

/** O inverso de `codificarCursor`: o que não tem o formato é recusado antes de chegar ao banco. */
export const cursorSchema = z.base64url().transform((cursor, contexto): Posicao => {
  const partes = Buffer.from(cursor, 'base64url').toString().split(SEPARADOR);
  const posicao = posicaoSchema.safeParse(partes);
  if (!posicao.success) {
    contexto.addIssue({ code: 'custom', message: 'cursor em formato inválido' });
    return z.NEVER;
  }
  const [publicadoEm, id] = posicao.data;
  return { publicadoEm, id };
});

/** O `publicadoEm` da posição, como coluna da consulta que vai gerar o cursor. */
export const publicadoEmExato = sql<string>`to_char(${anuncio.publicadoEm} at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`;

/** O que vem depois da posição, na ordem de publicação e id. Não usa o item: ele pode ter mudado de estado (CA-03). */
export const depoisDaPosicao = ({ publicadoEm, id }: Posicao) =>
  sql`(${anuncio.publicadoEm}, ${anuncio.id}) < (${publicadoEm}::timestamptz, ${id}::uuid)`;
