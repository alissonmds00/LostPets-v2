'use server';

import type { PaginaDeAnuncios, Tipo } from '@lost-pets/contracts';
import { buscarLista } from './api';

/** A parte seguinte, pedida pelo navegador. Quem valida o tipo e o cursor é a API. */
export async function buscarParteSeguinte(cursor: string, tipo?: Tipo): Promise<PaginaDeAnuncios> {
  const parte = await buscarLista({ tipo, cursor });
  if (!parte) throw new Error('A API recusou o pedido da parte seguinte');
  return parte;
}
