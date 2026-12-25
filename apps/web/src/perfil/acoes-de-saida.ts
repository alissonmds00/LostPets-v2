'use server';

import { RedirectType, redirect } from 'next/navigation';
import { apagarCookieDeSessao, pedirSaida, type FalhaDaGravacao } from '@/identidade/api';
import { ENTRAR, PERFIL, urlComOrigem } from '@/identidade/rotas';

/** Só voltam na falha: no sucesso, redirecionam para Entrar (CA-31). */
export async function sairDesteAparelho(): Promise<FalhaDaGravacao> {
  return encerrar('/sair', 'saiu');
}

/** `semResposta` diz que uma saída de todos anterior ficou sem resposta: se a sessão já não existe, foi ela. */
export async function sairDeTodosOsAparelhos(semResposta: boolean): Promise<FalhaDaGravacao> {
  return encerrar('/sair/todos', 'saiu-de-todos', semResposta);
}

async function encerrar(
  caminho: '/sair' | '/sair/todos',
  aviso: 'saiu' | 'saiu-de-todos',
  semResposta = false,
): Promise<FalhaDaGravacao> {
  const resposta = await pedirSaida(caminho);
  if (resposta === 'falha' || resposta === 'sem-resposta') return resposta;
  await apagarCookieDeSessao();
  // A sessão que já tinha terminado não saiu dos outros aparelhos: a pessoa entra de novo para isso.
  const destino =
    resposta === 'saiu' || semResposta
      ? `${ENTRAR}?aviso=${aviso}`
      : `${urlComOrigem(ENTRAR, PERFIL)}&aviso=sessao-vencida`;
  redirect(destino, RedirectType.replace);
}
