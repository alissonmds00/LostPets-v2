// Proxy de falhas entre o web e a API. Roda sozinho em um contêiner (compose.e2e.yaml), direto no
// Node: por isso não importa nada do projeto além de tipos.
// Porta 3001: repassa os pedidos à API. Porta 3003: `PUT /` com o modo no corpo.
import { createServer, request, type IncomingMessage, type ServerResponse } from 'node:http';
import { text } from 'node:stream/consumers';
import type { ModoDaApi } from './sistema.js';

const API_URL = process.env.API_URL!;

const ATRASO_MS: Record<ModoDaApi, number> = {
  normal: 0,
  fora: 0,
  'sem-resposta': 10_000,
  lenta: 1_500,
  'falha-na-parte-seguinte': 0,
};

let modo: ModoDaApi = 'normal';

function deveFalhar(pedido: IncomingMessage): boolean {
  if (modo === 'fora') return true;
  return modo === 'falha-na-parte-seguinte' && new URL(pedido.url!, API_URL).searchParams.has('cursor');
}

function repassar(pedido: IncomingMessage, resposta: ServerResponse) {
  const repasse = request(
    new URL(pedido.url!, API_URL),
    { method: pedido.method, headers: pedido.headers },
    (daApi) => {
      resposta.writeHead(daApi.statusCode!, daApi.headers);
      daApi.pipe(resposta);
    },
  );
  repasse.on('error', () => resposta.destroy());
  pedido.pipe(repasse);
}

createServer((pedido, resposta) => {
  // Conexão cortada sem resposta, como quando a API cai.
  if (deveFalhar(pedido)) {
    pedido.socket.destroy();
    return;
  }
  const espera = setTimeout(() => repassar(pedido, resposta), ATRASO_MS[modo]);
  // Quem pediu pode desistir antes.
  resposta.on('close', () => clearTimeout(espera));
}).listen(3001);

createServer(async (pedido, resposta) => {
  const pedida = await text(pedido);
  if (pedido.method !== 'PUT' || !Object.hasOwn(ATRASO_MS, pedida)) {
    resposta.writeHead(400).end(`Use PUT com um destes modos: ${Object.keys(ATRASO_MS).join(', ')}`);
    return;
  }
  modo = pedida as ModoDaApi;
  resposta.writeHead(204).end();
}).listen(3003);
