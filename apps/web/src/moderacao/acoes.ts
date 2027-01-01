'use server';

import type { PaginaDaFila, PedidoDeLiberacao, PedidoDeSuspensao } from '@lost-pets/contracts';
import { refresh } from 'next/cache';
import { notFound, redirect } from 'next/navigation';
import { TERMOS, urlComOrigem } from '@/identidade/rotas';
import { buscarFila, gravarDecisao } from './api';
import { MODERACAO } from './rotas';

/** A parte seguinte, pedida pelo navegador. */
export async function buscarParteDaFila(cursor: string): Promise<PaginaDaFila> {
  const parte = await buscarFila(cursor);
  if (parte === 'nao-existe') notFound();
  if (parte === 'falta-aceite') redirect(urlComOrigem(TERMOS, MODERACAO));
  if (typeof parte === 'string') throw new Error('A parte seguinte da fila não veio');
  return parte;
}

/** Quem confere as fotos é a API. */
async function decidir(...decisao: Parameters<typeof gravarDecisao>): Promise<'decidido' | 'falha'> {
  const resposta = await gravarDecisao(...decisao);
  if (resposta === 'nao-existe') notFound();
  if (resposta === 'falta-aceite') redirect(urlComOrigem(TERMOS, MODERACAO));
  // A quantidade no menu vem do servidor.
  if (resposta === 'decidido') refresh();
  return resposta;
}

/** Pedida pelo navegador. */
export async function liberarAnuncio(id: string, pedido: PedidoDeLiberacao) {
  return decidir(id, 'liberacao', pedido);
}

/** Pedida pelo navegador. */
export async function suspenderAnuncio(id: string, pedido: PedidoDeSuspensao) {
  return decidir(id, 'suspensao', pedido);
}
