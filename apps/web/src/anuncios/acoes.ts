'use server';

import type { PaginaDeAnuncios } from '@lost-pets/contracts';
import { buscarLista } from './api';

/** A parte seguinte, pedida pelo navegador. Quem valida o cursor é a API. */
export async function buscarParteSeguinte(cursor: string): Promise<PaginaDeAnuncios> {
  return buscarLista({ cursor });
}
