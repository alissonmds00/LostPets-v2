'use server';

import { pedirContatoNaApi, type RespostaDoPedido } from './api';

/** O contato só chega ao navegador nesta resposta: nunca no HTML da página nem na URL. */
export async function pedirContato(id: string): Promise<RespostaDoPedido> {
  return pedirContatoNaApi(id);
}
