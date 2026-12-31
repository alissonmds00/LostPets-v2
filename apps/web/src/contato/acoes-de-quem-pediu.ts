'use server';

import type { PaginaDePedidos } from '@lost-pets/contracts';
import { redirect } from 'next/navigation';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { buscarQuemPediu } from './api-de-quem-pediu';
import { urlDeQuemPediu } from './rotas';

/** A parte seguinte, pedida pelo navegador. Sem sessão ou sem o aceite, volta à página depois. */
export async function buscarParteDePedidos(id: string, cursor: string): Promise<PaginaDePedidos> {
  const parte = await buscarQuemPediu(id, cursor);
  if (parte === 'sem-sessao') redirect(`${urlComOrigem(ENTRAR, urlDeQuemPediu(id))}&aviso=sessao-vencida`);
  if (parte === 'falta-aceite') redirect(urlComOrigem(TERMOS, urlDeQuemPediu(id)));
  if (typeof parte === 'string') throw new Error('A parte seguinte de "Quem pediu o contato" não veio');
  return parte;
}
