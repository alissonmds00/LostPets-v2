'use server';

import { refresh } from 'next/cache';
import { redirect } from 'next/navigation';
import { gravarSenha, type FalhaDaGravacao } from '@/identidade/api';
import { ENTRAR, PERFIL, TERMOS, urlComOrigem } from '@/identidade/rotas';

export type RespostaDaGravacao = 'gravada' | 'atual-recusada' | 'confirmar-identidade' | FalhaDaGravacao;

/** Sem sessão ou sem o aceite, leva a Entrar ou aos termos, que devolvem a pessoa ao Perfil (CA-23). */
export async function definirOuTrocarSenha(senhaNova: string, senhaAtual?: string): Promise<RespostaDaGravacao> {
  const resposta = await gravarSenha(senhaNova, senhaAtual);
  if (resposta === 'sem-sessao') redirect(`${urlComOrigem(ENTRAR, PERFIL)}&aviso=sessao-vencida`);
  if (resposta === 'falta-aceite') redirect(urlComOrigem(TERMOS, PERFIL));
  // Também na recusa: a senha pode ter sido definida em outra aba.
  if (resposta !== 'falha' && resposta !== 'sem-resposta') refresh();
  return resposta;
}
