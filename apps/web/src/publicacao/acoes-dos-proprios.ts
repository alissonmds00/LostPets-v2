'use server';

import { redirect } from 'next/navigation';
import { buscarMeusAnuncios } from '@/anuncios/api-proprio';
import { comPedidos, type PaginaComPedidos } from '@/contato/api-da-contagem';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { MEUS_ANUNCIOS } from './rotas';

/** A parte seguinte, pedida pelo navegador. Sem sessão ou sem o aceite, volta a "Meus anúncios" depois. */
export async function buscarParteDosProprios(cursor: string): Promise<PaginaComPedidos> {
  const parte = await buscarMeusAnuncios(cursor);
  if (parte === 'sem-sessao') redirect(`${urlComOrigem(ENTRAR, MEUS_ANUNCIOS)}&aviso=sessao-vencida`);
  if (parte === 'falta-aceite') redirect(urlComOrigem(TERMOS, MEUS_ANUNCIOS));
  if (typeof parte === 'string') throw new Error('A parte seguinte de "Meus anúncios" não veio');
  return comPedidos(parte);
}
