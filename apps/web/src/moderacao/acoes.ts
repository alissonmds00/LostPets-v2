'use server';

import type { PaginaDaFila, PedidoDeLiberacao } from '@lost-pets/contracts';
import { refresh } from 'next/cache';
import { notFound, redirect } from 'next/navigation';
import { TERMOS, urlComOrigem } from '@/identidade/rotas';
import { buscarFila, gravarLiberacao } from './api';
import { MODERACAO } from './rotas';

/** A parte seguinte, pedida pelo navegador. */
export async function buscarParteDaFila(cursor: string): Promise<PaginaDaFila> {
  const parte = await buscarFila(cursor);
  if (parte === 'nao-existe') notFound();
  if (parte === 'falta-aceite') redirect(urlComOrigem(TERMOS, MODERACAO));
  if (typeof parte === 'string') throw new Error('A parte seguinte da fila não veio');
  return parte;
}

/** Pedida pelo navegador. Quem confere as fotos é a API. */
export async function liberarAnuncio(id: string, pedido: PedidoDeLiberacao): Promise<'liberado' | 'falha'> {
  const resposta = await gravarLiberacao(id, pedido);
  if (resposta === 'nao-existe') notFound();
  if (resposta === 'falta-aceite') redirect(urlComOrigem(TERMOS, MODERACAO));
  // A quantidade no menu vem do servidor.
  if (resposta === 'liberado') refresh();
  return resposta;
}
