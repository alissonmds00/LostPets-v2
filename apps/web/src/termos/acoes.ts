'use server';

import { RedirectType, redirect } from 'next/navigation';
import { apagarCookieDeSessao, gravarAceite, gravarRecusa, type RespostaDoAceite } from '@/identidade/api';
import { enderecoDeRetorno } from '@/identidade/endereco-de-retorno';
import { ENTRAR, urlComOrigem } from '@/identidade/rotas';

/** Pedido pelo navegador. Quem valida a versão é a API. */
export async function aceitarTermos(versao: string): Promise<RespostaDoAceite> {
  return gravarAceite(versao);
}

/**
 * Só volta na falha: no sucesso, apaga o cookie e redireciona para Entrar. Apagar o cookie faz o Next montar a página
 * de novo, e por isso o destino sai daqui, e não do navegador.
 */
export async function recusarTermos(origem: string): Promise<'falha'> {
  const resposta = await gravarRecusa();
  if (resposta === 'falha') return 'falha';
  await apagarCookieDeSessao();
  const destino =
    resposta === 'sem-sessao'
      ? `${urlComOrigem(ENTRAR, enderecoDeRetorno(origem))}&aviso=sessao-vencida`
      : `${ENTRAR}?aviso=${resposta}`;
  redirect(destino, RedirectType.replace);
}
