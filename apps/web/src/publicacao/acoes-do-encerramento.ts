'use server';

import type { Desfecho } from '@lost-pets/contracts';
import { redirect } from 'next/navigation';
import type { FalhaDaGravacao } from '@/identidade/api';
import { ENTRAR, TERMOS, urlComOrigem } from '@/identidade/rotas';
import { gravarEncerramento } from './api';
import { urlDeEncerrar } from './rotas';

/** Pedido pelo navegador. Quem valida o desfecho é a API. Sem sessão ou sem o aceite, volta à tela depois. */
export async function encerrarAnuncio(id: string, desfecho: Desfecho): Promise<'encerrado' | 'recusado' | FalhaDaGravacao> {
  const resposta = await gravarEncerramento(id, desfecho);
  if (resposta === 'sem-sessao') redirect(`${urlComOrigem(ENTRAR, urlDeEncerrar(id))}&aviso=sessao-vencida`);
  if (resposta === 'falta-aceite') redirect(urlComOrigem(TERMOS, urlDeEncerrar(id)));
  return resposta;
}
