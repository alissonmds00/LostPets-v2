// A OpenAI falsa da integração, apontada pela variável do endereço em `moderacao.ts`. Reconhece a foto pela largura
// (ver `nomes-da-moderacao.ts`). O formato é o de `POST /v1/moderations` com `omni-moderation-latest`.
import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { text } from 'node:stream/consumers';
import sharp from 'sharp';
import { FOTO_DE_CASO } from './nomes-da-moderacao.js';

const CATEGORIAS = [
  'harassment',
  'harassment/threatening',
  'hate',
  'hate/threatening',
  'illicit',
  'illicit/violent',
  'self-harm',
  'self-harm/intent',
  'self-harm/instructions',
  'sexual',
  'sexual/minors',
  'violence',
  'violence/graphic',
] as const;
export type Categoria = (typeof CATEGORIAS)[number];

export type ModoDaOpenAi =
  | 'responde'
  /** Corta a conexão. */
  | 'fora'
  /** Não responde. */
  | 'lento'
  | 'erro-400'
  | 'erro-429'
  | 'erro-500'
  | 'corpo-invalido'
  /** Um resultado sem as categorias. */
  | 'corpo-incompleto';

export interface PedidoRecebido {
  largura: number;
  autorizacao: string | undefined;
  /** O corpo inteiro, como chegou. */
  corpo: string;
}

export interface OpenAiFalsa {
  url: string;
  /** As categorias marcadas na foto dessa largura. Sem registro, nenhuma. */
  classificar(largura: number, categorias: readonly Categoria[]): void;
  /** Vale para os próximos `vezes` pedidos; depois, `responde`. */
  usar(modo: ModoDaOpenAi, vezes?: number): void;
  /** Segura as respostas (da largura dada, ou todas) até a função devolvida ser chamada. */
  segurar(largura?: number): () => void;
  recebidos(): PedidoRecebido[];
  /** Esquece os pedidos recebidos. */
  esquecer(): void;
  reiniciar(): void;
  fechar(): Promise<void>;
}

export async function criarOpenAiFalsa(): Promise<OpenAiFalsa> {
  let modo: ModoDaOpenAi = 'responde';
  let restantes = Infinity;
  let pedidos: PedidoRecebido[] = [];
  const categoriasPorLargura = new Map<number, readonly Categoria[]>();
  const travas = new Set<{ largura?: number; solta: Promise<void> }>();

  const servidor = createServer(async (pedido, resposta) => {
    const corpo = await text(pedido);
    const imagem = /data:image\/[a-z]+;base64,([A-Za-z0-9+/=]+)/.exec(corpo)?.[1];
    const { width: largura = 0 } = imagem ? await sharp(Buffer.from(imagem, 'base64')).metadata() : {};
    pedidos.push({ largura, autorizacao: pedido.headers.authorization, corpo });

    const atual = restantes-- > 0 ? modo : 'responde';
    await Promise.all([...travas].filter((t) => (t.largura ?? largura) === largura).map((t) => t.solta));
    if (atual === 'fora') return void pedido.socket.destroy();
    if (atual === 'lento') return;
    if (atual.startsWith('erro-')) return void resposta.writeHead(Number(atual.slice(5))).end('{}');
    if (atual === 'corpo-invalido') return void resposta.end('<html></html>');

    const marcadas = categoriasPorLargura.get(largura) ?? [];
    const porCategoria = <T>(valor: (categoria: Categoria) => T) =>
      Object.fromEntries(CATEGORIAS.map((categoria) => [categoria, valor(categoria)]));
    const resultado =
      atual === 'corpo-incompleto'
        ? { flagged: false }
        : {
            flagged: marcadas.length > 0,
            categories: porCategoria((c) => marcadas.includes(c)),
            category_scores: porCategoria((c) => (marcadas.includes(c) ? 0.99 : 0.01)),
            category_applied_input_types: porCategoria(() => ['image']),
          };
    resposta
      .setHeader('content-type', 'application/json')
      .end(JSON.stringify({ id: 'modr-falsa', model: 'omni-moderation-latest', results: [resultado] }));
  }).listen(0, '127.0.0.1');
  await once(servidor, 'listening');

  const falsa: OpenAiFalsa = {
    url: `http://127.0.0.1:${(servidor.address() as AddressInfo).port}/v1`,
    classificar: (largura, categorias) => void categoriasPorLargura.set(largura, categorias),
    usar(novo, vezes = Infinity) {
      modo = novo;
      restantes = vezes;
    },
    segurar(largura) {
      let soltar!: () => void;
      const trava = { largura, solta: new Promise<void>((resolver) => (soltar = resolver)) };
      travas.add(trava);
      return () => {
        travas.delete(trava);
        soltar();
      };
    },
    recebidos: () => [...pedidos],
    esquecer: () => void (pedidos = []),
    reiniciar() {
      modo = 'responde';
      restantes = Infinity;
      pedidos = [];
      travas.clear();
      categoriasPorLargura.clear();
      for (const { largura, categorias } of Object.values(FOTO_DE_CASO)) categoriasPorLargura.set(largura, categorias);
    },
    async fechar() {
      servidor.close();
      servidor.closeAllConnections();
    },
  };
  falsa.reiniciar();
  return falsa;
}
