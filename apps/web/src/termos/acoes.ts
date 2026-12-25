'use server';

import { RedirectType, redirect } from 'next/navigation';
import {
  apagarCookieDeSessao,
  gravarAceite,
  gravarRecusa,
  type FalhaDaGravacao,
  type RespostaDoAceite,
} from '@/identidade/api';
import { enderecoDeRetorno } from '@/identidade/endereco-de-retorno';
import { ENTRAR, urlComOrigem } from '@/identidade/rotas';

/** Pedido pelo navegador. Quem valida a versão é a API. */
export async function aceitarTermos(versao: string): Promise<RespostaDoAceite> {
  return gravarAceite(versao);
}

/**
 * Só volta na falha: no sucesso, apaga o cookie e redireciona para Entrar. Apagar o cookie faz o Next montar a página
 * de novo, e por isso o destino sai daqui, e não do navegador.
 *
 * `semResposta` diz que uma recusa anterior ficou sem resposta: se a sessão já não existe, foi ela que a encerrou.
 */
export async function recusarTermos(
  origem: string,
  semResposta?: { jaAceitouAntes: boolean },
): Promise<FalhaDaGravacao> {
  const resposta = await gravarRecusa();
  if (resposta === 'falha' || resposta === 'sem-resposta') return resposta;
  await apagarCookieDeSessao();
  const feitaAntes = semResposta && (semResposta.jaAceitouAntes ? 'recusou-versao-nova' : 'conta-apagada');
  const aviso = resposta === 'sem-sessao' ? feitaAntes : resposta;
  const destino = aviso
    ? `${ENTRAR}?aviso=${aviso}`
    : `${urlComOrigem(ENTRAR, enderecoDeRetorno(origem))}&aviso=sessao-vencida`;
  redirect(destino, RedirectType.replace);
}
