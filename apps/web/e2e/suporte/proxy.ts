// Proxy de falhas entre o web e a API. Roda sozinho em um contêiner (compose.e2e.yaml), direto no
// Node: por isso não importa nada do projeto além de tipos.
// Porta 3001: repassa os pedidos à API. Porta 3003, só com PUT: `/` com o modo no corpo, que também desfaz os outros dois;
// `/perder-resposta`, para o próximo envio com fotos; `/atrasar-envios` com os milissegundos no corpo.
// Porta 3004: o ViaCEP falso, para onde aponta o `VIACEP_URL` da API.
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
  'sem-pedidos': 0,
};

let modo: ModoDaApi = 'normal';
let perderProximaResposta = false;
let atrasoDosEnviosMs = 0;

/** Só a publicação: a lista usa GET. */
const ehEnvio = (pedido: IncomingMessage) => pedido.method === 'POST' && pedido.url === '/anuncios';

function deveFalhar(pedido: IncomingMessage): boolean {
  if (modo === 'fora') return true;
  if (modo === 'sem-pedidos') {
    const { pathname } = new URL(pedido.url!, API_URL);
    return pathname.endsWith('/contato/pedido') || pathname === '/conta/pedidos-de-contato';
  }
  return modo === 'falha-na-parte-seguinte' && new URL(pedido.url!, API_URL).searchParams.has('cursor');
}

function repassar(pedido: IncomingMessage, resposta: ServerResponse) {
  const perder = perderProximaResposta && ehEnvio(pedido);
  if (perder) perderProximaResposta = false;
  const repasse = request(
    new URL(pedido.url!, API_URL),
    { method: pedido.method, headers: pedido.headers },
    (daApi) => {
      // A API só responde depois de gravar.
      if (perder) {
        pedido.socket.destroy();
        return;
      }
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
  const espera = setTimeout(() => repassar(pedido, resposta), ehEnvio(pedido) && atrasoDosEnviosMs ? atrasoDosEnviosMs : ATRASO_MS[modo]);
  // Quem pediu pode desistir antes.
  resposta.on('close', () => clearTimeout(espera));
}).listen(3001);

createServer(async (pedido, resposta) => {
  const pedida = await text(pedido);
  if (pedido.method === 'PUT' && pedido.url === '/perder-resposta') {
    perderProximaResposta = true;
    resposta.writeHead(204).end();
    return;
  }
  if (pedido.method === 'PUT' && pedido.url === '/atrasar-envios') {
    atrasoDosEnviosMs = Number(pedida);
    resposta.writeHead(204).end();
    return;
  }
  if (pedido.method !== 'PUT' || !Object.hasOwn(ATRASO_MS, pedida)) {
    resposta.writeHead(400).end(`Use PUT com um destes modos: ${Object.keys(ATRASO_MS).join(', ')}`);
    return;
  }
  modo = pedida as ModoDaApi;
  perderProximaResposta = false;
  atrasoDosEnviosMs = 0;
  resposta.writeHead(204).end();
}).listen(3003);

createServer((pedido, resposta) => {
  const conhecido = pedido.url === '/ws/40020000/json/';
  resposta.setHeader('content-type', 'application/json; charset=utf-8').end(
    JSON.stringify(
      conhecido
        ? { logradouro: 'Praça Municipal', bairro: 'Comércio', localidade: 'Salvador', uf: 'BA' }
        : { erro: 'true' },
    ),
  );
}).listen(3004);
