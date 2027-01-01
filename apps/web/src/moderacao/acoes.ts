'use server';

import type { ItemDaFila, PaginaDaFila, PedidoDeLiberacao, PedidoDeSuspensao } from '@lost-pets/contracts';
import { refresh } from 'next/cache';
import { notFound, redirect, unstable_rethrow } from 'next/navigation';
import type { FalhaDaGravacao } from '@/identidade/api';
import { TERMOS, urlComOrigem } from '@/identidade/rotas';
import { buscarFila, gravarDecisao } from './api';
import { MODERACAO } from './rotas';

/** A parte seguinte, pedida pelo navegador. Sem o cursor, a primeira. */
export async function buscarParteDaFila(cursor?: string): Promise<PaginaDaFila> {
  const parte = await buscarFila(cursor);
  if (parte === 'nao-existe') notFound();
  if (parte === 'falta-aceite') redirect(urlComOrigem(TERMOS, MODERACAO));
  if (typeof parte === 'string') throw new Error('A parte da fila não veio');
  return parte;
}

type Lugar = Pick<ItemDaFila, 'id' | 'emAnaliseDesde'>;

/** O anúncio como está agora; `undefined` se não está mais na fila. */
async function reler({ id, emAnaliseDesde }: Lugar): Promise<ItemDaFila | undefined> {
  let cursor: string | undefined;
  do {
    const parte = await buscarParteDaFila(cursor);
    const atual = parte.itens.find((item) => item.id === id);
    if (atual) return atual;
    // A edição não muda o lugar dele na ordem: depois desse instante, não adianta procurar.
    if (parte.itens.some((item) => item.emAnaliseDesde > emAnaliseDesde)) return undefined;
    cursor = parte.proximoCursor;
  } while (cursor);
  return undefined;
}

/** Se as fotos mudaram, o anúncio como está agora; `'saiu'` se ele não espera mais decisão. Nos dois, nada foi gravado. */
export type RespostaDaDecisao = 'decidido' | 'saiu' | ItemDaFila | FalhaDaGravacao;

/** Quem confere as fotos é a API. */
async function decidir(
  lugar: Lugar,
  decisao: 'liberacao' | 'suspensao',
  pedido: PedidoDeLiberacao | PedidoDeSuspensao,
): Promise<RespostaDaDecisao> {
  const resposta = await gravarDecisao(lugar.id, decisao, pedido);
  if (resposta === 'nao-existe') notFound();
  if (resposta === 'falta-aceite') redirect(urlComOrigem(TERMOS, MODERACAO));
  if (resposta === 'mudou') {
    try {
      const atual = await reler(lugar);
      if (atual) return atual;
    } catch (erro) {
      unstable_rethrow(erro);
      // Repetir é seguro: a API recusa de novo, e a fila é relida.
      return 'falha';
    }
    refresh();
    return 'saiu';
  }
  // A quantidade no menu vem do servidor.
  if (resposta === 'decidido') refresh();
  return resposta;
}

/** Pedida pelo navegador. */
export async function liberarAnuncio(lugar: Lugar, pedido: PedidoDeLiberacao) {
  return decidir(lugar, 'liberacao', pedido);
}

/** Pedida pelo navegador. */
export async function suspenderAnuncio(lugar: Lugar, pedido: PedidoDeSuspensao) {
  return decidir(lugar, 'suspensao', pedido);
}
