'use server';

import { RedirectType, redirect } from 'next/navigation';
import { apagarCookieDeSessao, pedirSaida } from '@/identidade/api';
import { ENTRAR, PERFIL, urlComOrigem } from '@/identidade/rotas';

/** Só voltam na falha: no sucesso, redirecionam para Entrar (CA-31). */
export async function sairDesteAparelho(): Promise<'falha'> {
  return encerrar('/sair', 'saiu');
}

export async function sairDeTodosOsAparelhos(): Promise<'falha'> {
  return encerrar('/sair/todos', 'saiu-de-todos');
}

async function encerrar(caminho: '/sair' | '/sair/todos', aviso: 'saiu' | 'saiu-de-todos'): Promise<'falha'> {
  const resposta = await pedirSaida(caminho);
  if (resposta === 'falha') return 'falha';
  await apagarCookieDeSessao();
  // A sessão que já tinha terminado não saiu dos outros aparelhos: a pessoa entra de novo para isso.
  const destino = resposta === 'saiu' ? `${ENTRAR}?aviso=${aviso}` : `${urlComOrigem(ENTRAR, PERFIL)}&aviso=sessao-vencida`;
  redirect(destino, RedirectType.replace);
}
