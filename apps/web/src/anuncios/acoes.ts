'use server';

import type { PaginaDeAnuncios } from '@lost-pets/contracts';
import { buscarLista } from './api';
import type { Busca } from './componentes/busca';

/** A parte seguinte, pedida pelo navegador. Quem valida a busca e o cursor é a API. */
export async function buscarParteSeguinte(cursor: string, { tipo, raio, ponto }: Busca): Promise<PaginaDeAnuncios> {
  const parte = await buscarLista({ tipo, cursor, raio, ponto });
  if (!parte) throw new Error('A API recusou o pedido da parte seguinte');
  return parte;
}
