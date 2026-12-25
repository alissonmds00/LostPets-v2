'use server';

import { refresh } from 'next/cache';
import { redirect } from 'next/navigation';
import { gravarNome, type FalhaDaGravacao } from '@/identidade/api';
import { ENTRAR, PERFIL, TERMOS, urlComOrigem } from '@/identidade/rotas';

/** Sem sessão ou sem o aceite, leva a Entrar ou aos termos, que devolvem a pessoa ao Perfil (CA-23). */
export async function alterarNome(nome: string): Promise<'gravado' | FalhaDaGravacao> {
  const resposta = await gravarNome(nome);
  if (resposta === 'sem-sessao') redirect(`${urlComOrigem(ENTRAR, PERFIL)}&aviso=sessao-vencida`);
  if (resposta === 'falta-aceite') redirect(urlComOrigem(TERMOS, PERFIL));
  // O nome novo aparece no Perfil e no cabeçalho na mesma resposta.
  if (resposta === 'gravado') refresh();
  return resposta;
}
