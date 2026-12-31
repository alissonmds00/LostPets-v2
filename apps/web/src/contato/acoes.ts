'use server';

import { redirect } from 'next/navigation';
import { urlDoAnuncio } from '@/anuncios/rotas';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { pedirContatoNaApi, type RespostaDoPedido } from './api';

export type ResultadoDoPedido = Exclude<RespostaDoPedido, { em: 'sem-sessao' | 'falta-aceite' }>;

/**
 * O contato só chega ao navegador nesta resposta: nunca no HTML da página nem na URL. Sem sessão ou sem o aceite, a
 * pessoa passa por Entrar ou pelos termos e volta ao anúncio, sem nada liberado sozinho (CA-86).
 */
export async function pedirContato(id: string): Promise<ResultadoDoPedido> {
  const resposta = await pedirContatoNaApi(id);
  if (resposta.em === 'sem-sessao') redirect(`${urlComOrigem(ENTRAR, urlDoAnuncio(id))}&aviso=sessao-vencida`);
  if (resposta.em === 'falta-aceite') redirect(urlComOrigem(TERMOS, urlDoAnuncio(id)));
  return resposta;
}
