'use server';

import type { PaginaDaFila } from '@lost-pets/contracts';
import { notFound, redirect } from 'next/navigation';
import { TERMOS, urlComOrigem } from '@/identidade/rotas';
import { buscarFila } from './api';
import { MODERACAO } from './rotas';

/** A parte seguinte, pedida pelo navegador. */
export async function buscarParteDaFila(cursor: string): Promise<PaginaDaFila> {
  const parte = await buscarFila(cursor);
  if (parte === 'nao-existe') notFound();
  if (parte === 'falta-aceite') redirect(urlComOrigem(TERMOS, MODERACAO));
  if (typeof parte === 'string') throw new Error('A parte seguinte da fila não veio');
  return parte;
}
