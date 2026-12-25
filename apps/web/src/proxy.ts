import { CABECALHO_DO_CODIGO } from '@lost-pets/contracts';
import { NextResponse, type NextRequest } from 'next/server';
import { escreverRegistro } from './anuncios/registro';
import { renovarCookieDeSessao } from './identidade/renovar-cookie';
import { CABECALHO_DO_CAMINHO } from './identidade/rotas';

/** Antes de cada página e ação: dá o código da requisição, que segue até a API, e a registra (CA-19). */
export function proxy(pedido: NextRequest) {
  // Sempre um novo: o do visitante não vale.
  const codigo = crypto.randomUUID();
  const cabecalhos = new Headers(pedido.headers);
  cabecalhos.set(CABECALHO_DO_CODIGO, codigo);
  // Sem a parte da consulta: ela traz o que o visitante digitar.
  const caminho = pedido.nextUrl.pathname;
  // A consulta segue só para a página, que devolve a pessoa a ela depois de entrar (CA-30).
  cabecalhos.set(CABECALHO_DO_CAMINHO, caminho + pedido.nextUrl.search);
  escreverRegistro(codigo, { metodo: pedido.method, caminho });
  const opcoes = { request: { headers: cabecalhos } };
  // O Next.js responde 500 a um id que não se decodifica; reescrito, é o mesmo 404 dos outros (CA-08).
  const resposta =
    caminho.startsWith('/anuncios/') && !decodifica(caminho)
      ? NextResponse.rewrite(new URL('/anuncio-indisponivel', pedido.url), opcoes)
      : NextResponse.next(opcoes);
  // Só em leituras, para não desfazer o cookie que uma ação apague.
  return pedido.method === 'GET' ? renovarCookieDeSessao(pedido, resposta) : resposta;
}

function decodifica(caminho: string): boolean {
  try {
    decodeURIComponent(caminho);
    return true;
  } catch {
    return false;
  }
}

/**
 * Os arquivos do próprio site ficam de fora. Os envios com fotos também: aqui, o Next guarda o corpo na memória e o
 * corta em 10 MB. O valor precisa ser literal, porque o Next o lê no build.
 */
export const config = { matcher: '/((?!_next/static|_next/image|favicon.ico|publicar/envio$|anuncios/[^/]+/editar/envio$).*)' };
