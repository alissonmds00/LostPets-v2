import { COOKIES_DE_SESSAO, DURACAO_DA_SESSAO_EM_SEGUNDOS } from '@lost-pets/contracts';
import type { NextRequest, NextResponse } from 'next/server';

/**
 * O uso empurra o vencimento do cookie (CA-30). A API renova a sessão no banco, mas o `Set-Cookie` dela não chega ao
 * navegador: as páginas são montadas no servidor, que não grava cookies. Quem diz se a sessão vale continua sendo a
 * API. Só em leituras, para não desfazer o cookie que uma ação apague.
 */
export function renovarCookieDeSessao(pedido: NextRequest, resposta: NextResponse): NextResponse {
  if (pedido.method !== 'GET') return resposta;
  for (const nome of COOKIES_DE_SESSAO) {
    const valor = pedido.cookies.get(nome)?.value;
    if (!valor) continue;
    resposta.cookies.set(nome, valor, { ...atributosDoCookie(nome), maxAge: DURACAO_DA_SESSAO_EM_SEGUNDOS });
  }
  return resposta;
}

/** Os mesmos atributos com que a API o grava. Sem o `Secure`, o navegador ignora até o apagamento. */
export function atributosDoCookie(nome: string) {
  return { httpOnly: true, sameSite: 'lax', path: '/', secure: nome.startsWith('__Secure-') } as const;
}
