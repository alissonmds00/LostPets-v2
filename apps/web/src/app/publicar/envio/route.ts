import { CABECALHO_DO_CODIGO } from '@lost-pets/contracts';
import { NextResponse, type NextRequest } from 'next/server';
import { registrarFalha, urlDaApi } from '@/anuncios/api';
import { escreverRegistro } from '@/anuncios/registro';
import { cookieDeSessao, origemDoNavegador } from '@/identidade/api';
import { renovarCookieDeSessao } from '@/identidade/renovar-cookie';

/**
 * O envio com fotos, repassado à API conforme chega, sem ser guardado inteiro aqui. O `proxy.ts` não passa por este
 * caminho, porque cortaria corpos acima de 10 MB: o código da requisição, o registro e a renovação do cookie, que são
 * dele nas outras rotas, são refeitos aqui.
 */
export async function POST(pedido: NextRequest) {
  // Sempre um novo: o do visitante não vale.
  const codigo = crypto.randomUUID();
  escreverRegistro(codigo, { metodo: pedido.method, caminho: pedido.nextUrl.pathname });
  const cookie = await cookieDeSessao();
  try {
    const daApi = await fetch(urlDaApi('/anuncios'), {
      method: 'POST',
      cache: 'no-store',
      headers: {
        [CABECALHO_DO_CODIGO]: codigo,
        // Traz o separador das partes.
        'content-type': pedido.headers.get('content-type') ?? '',
        ...(cookie && { cookie }),
        ...(await origemDoNavegador()),
      },
      body: pedido.body,
      // Sem isto, o `fetch` não aceita um corpo que ainda está chegando.
      duplex: 'half',
      signal: pedido.signal,
    } as RequestInit);
    const resposta = new NextResponse(await daApi.text(), {
      status: daApi.status,
      headers: { 'content-type': 'application/json' },
    });
    // Recusada a sessão, não há o que renovar.
    return daApi.status === 401 ? resposta : renovarCookieDeSessao(pedido, resposta);
  } catch (erro) {
    await registrarFalha(erro, codigo);
    // A API pode ter gravado: quem recebe não pode dizer que nada aconteceu.
    return new NextResponse(null, { status: 504 });
  }
}
