import { eq } from 'drizzle-orm';
import type { Banco } from '../banco/banco.module.js';
import { anuncio, anuncioFoto } from './esquema.js';

/** O banco guarda só a chave; o bucket é público. */
export function urlDaFoto(urlBase: string, chave: string | null): string {
  return `${urlBase}/${chave}`;
}

/** A de menor ordem, para juntar com `innerJoinLateral` a uma consulta de `anuncio`. */
export const fotoPrincipalDoAnuncio = (banco: Banco) =>
  banco
    .select({ chave: anuncioFoto.chave, verificacao: anuncioFoto.verificacao })
    .from(anuncioFoto)
    .where(eq(anuncioFoto.anuncioId, anuncio.id))
    .orderBy(anuncioFoto.ordem)
    .limit(1)
    .as('foto_principal');
