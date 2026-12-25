import { CABECALHO_DO_CODIGO, maximoDoEnvio } from '@lost-pets/contracts';
import { NextResponse, type NextRequest } from 'next/server';
import { registrarFalha, urlDaApi } from '@/anuncios/api';
import { escreverRegistro } from '@/anuncios/registro';
import { cookieDeSessao, origemDoNavegador } from '@/identidade/api';
import { renovarCookieDeSessao } from '@/identidade/renovar-cookie';

/**
 * O envio com fotos, repassado à API conforme chega. O `proxy.ts` não passa por este caminho, porque cortaria corpos
 * acima de 10 MB: o código da requisição, o registro e a renovação do cookie, que são dele nas outras rotas, são refeitos
 * aqui.
 */
export async function POST(pedido: NextRequest) {
  // Sempre um novo: o do visitante não vale.
  const codigo = crypto.randomUUID();
  escreverRegistro(codigo, { metodo: pedido.method, caminho: pedido.nextUrl.pathname });
  const cookie = await cookieDeSessao();
  const envio = pedido.body ? repassar(pedido.body, limiteDoEnvio()) : undefined;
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
      body: envio?.corpo,
      // Sem isto, o `fetch` não aceita um corpo que ainda está chegando.
      duplex: 'half',
      signal: pedido.signal,
    } as RequestInit);
    await envio?.lido;
    const resposta = new NextResponse(await daApi.text(), {
      status: daApi.status,
      headers: { 'content-type': 'application/json' },
    });
    // Recusada a sessão, não há o que renovar.
    return daApi.status === 401 ? resposta : renovarCookieDeSessao(pedido, resposta);
  } catch (erro) {
    await registrarFalha(erro, codigo);
    await envio?.lido;
    // A API pode ter gravado: quem recebe não pode dizer que nada aconteceu.
    return new NextResponse(null, { status: 504 });
  }
}

/** Lido a cada pedido, como o endereço da API. */
function limiteDoEnvio(): number {
  const maximoDaFoto = Number(process.env.FOTO_TAMANHO_MAXIMO_EM_BYTES);
  if (!(maximoDaFoto > 0)) throw new Error('Variável de ambiente ausente ou inválida: FOTO_TAMANHO_MAXIMO_EM_BYTES (ver .env.example)');
  return maximoDoEnvio(maximoDaFoto);
}

/**
 * O corpo para a API, cortado assim que passa do limite: ela já viu o bastante para recusar. O original é lido até o fim,
 * sem esperar por ela, por dois motivos: o Next guarda na memória tudo o que chega e não foi lido, e responder ao
 * navegador com o envio pela metade derrubaria a conexão, e ele não receberia a recusa. `lido` avisa que terminou.
 */
function repassar(original: ReadableStream<Uint8Array>, limite: number) {
  let controle!: ReadableStreamDefaultController<Uint8Array>;
  let aberto = true;
  const corpo = new ReadableStream<Uint8Array>({
    start: (dado) => void (controle = dado),
    // A API respondeu antes do fim, como a quem está sem sessão.
    cancel: () => void (aberto = false),
  });
  const ler = async () => {
    let bytes = 0;
    try {
      for await (const pedaco of original) {
        if (!aberto) continue;
        controle.enqueue(pedaco);
        bytes += pedaco.length;
        if (bytes > limite) {
          aberto = false;
          controle.close();
        }
      }
      if (aberto) controle.close();
    } catch (erro) {
      // Quem enviava foi embora.
      if (aberto) controle.error(erro);
    }
  };
  return { corpo, lido: ler() };
}
