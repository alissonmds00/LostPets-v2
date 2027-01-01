'use server';

import { buscarParaEsperar, type AnuncioEmEspera } from '@/anuncios/api-proprio';

/** Uma consulta da tela de espera. Sem sessão, de outra conta ou inexistente contam como falha. */
export async function consultarEstado(id: string): Promise<AnuncioEmEspera['estado'] | 'falha'> {
  const anuncio = await buscarParaEsperar(id);
  return typeof anuncio === 'string' ? 'falha' : anuncio.estado;
}
