'use server';

import { RedirectType, redirect } from 'next/navigation';
import { abrirSessaoComSenha } from './api';
import { enderecoDeRetorno } from './endereco-de-retorno';
import { TERMOS, urlComOrigem } from './rotas';

/**
 * Só volta na recusa e na falha. No sucesso, passa pelos termos, que levam à origem quem já aceitou a versão atual. O
 * destino sai daqui, e não do navegador: gravar o cookie faz o Next montar Entrar de novo, e ela pularia os termos.
 */
export async function entrarComSenha(email: string, senha: string, origem?: string): Promise<'recusada' | 'falha'> {
  const resposta = await abrirSessaoComSenha(email, senha);
  if (resposta !== 'entrou') return resposta;
  redirect(urlComOrigem(TERMOS, enderecoDeRetorno(origem)), RedirectType.replace);
}
