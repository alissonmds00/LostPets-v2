// A OpenAI simulada de desenvolvimento, do E2E e da CI: só `POST /v1/moderations`. Roda sozinha em um contêiner
// (compose.yaml), direto no Node, sem dependências. Não há foto violenta nem sexual no projeto: o caso é reconhecido
// pelas dimensões do JPEG, que o site e a API preservam abaixo de 1200 px. Os mesmos casos estão em
// `apps/api/test/suporte/nomes-da-moderacao.ts`.
import { createServer } from 'node:http';
import { text } from 'node:stream/consumers';
import { setTimeout as esperar } from 'node:timers/promises';

const ALTURA_DO_CASO = 97;
const CASO_POR_LARGURA: Record<number, { categoria?: string; atrasoMs?: number }> = {
  301: { categoria: 'sexual' },
  302: { categoria: 'violence' },
  303: { atrasoMs: 4_000 },
};

const CATEGORIAS = [
  'harassment', 'harassment/threatening', 'hate', 'hate/threatening', 'illicit', 'illicit/violent',
  'self-harm', 'self-harm/intent', 'self-harm/instructions', 'sexual', 'sexual/minors', 'violence', 'violence/graphic',
];

/** Percorre os segmentos até o SOF, que traz as dimensões. C4, C8 e CC ficam na mesma faixa e não são SOF. */
function dimensoes(jpeg: Buffer): { altura: number; largura: number } | undefined {
  for (let i = 2; i + 9 <= jpeg.length; i += 2 + jpeg.readUInt16BE(i + 2)) {
    const marcador = jpeg[i + 1]!;
    if (marcador >= 0xc0 && marcador <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marcador)) {
      return { altura: jpeg.readUInt16BE(i + 5), largura: jpeg.readUInt16BE(i + 7) };
    }
  }
}

createServer(async (pedido, resposta) => {
  const corpo = await text(pedido);
  if (pedido.method !== 'POST' || pedido.url !== '/v1/moderations') return void resposta.writeHead(404).end('{}');
  const imagem = /data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/.exec(corpo)?.[1];
  const tamanho = imagem && dimensoes(Buffer.from(imagem, 'base64'));
  if (!tamanho) return void resposta.writeHead(400).end('{}');

  const { categoria, atrasoMs = 0 } = (tamanho.altura === ALTURA_DO_CASO && CASO_POR_LARGURA[tamanho.largura]) || {};
  await esperar(atrasoMs);
  const porCategoria = <T>(valor: (nome: string) => T) => Object.fromEntries(CATEGORIAS.map((nome) => [nome, valor(nome)]));
  resposta.setHeader('content-type', 'application/json').end(
    JSON.stringify({
      id: 'modr-simulada',
      model: 'omni-moderation-latest',
      results: [
        {
          flagged: categoria !== undefined,
          categories: porCategoria((nome) => nome === categoria),
          category_scores: porCategoria((nome) => (nome === categoria ? 0.99 : 0.01)),
          category_applied_input_types: porCategoria(() => ['image']),
        },
      ],
    }),
  );
}).listen(4010);
