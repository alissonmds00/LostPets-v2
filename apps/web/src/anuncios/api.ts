import 'server-only';
import {
  CABECALHO_DO_CODIGO,
  paginaDeAnunciosSchema,
  type PaginaDeAnuncios,
  type Ponto,
  type Raio,
  type Tipo,
} from '@lost-pets/contracts';
import { headers } from 'next/headers';
import { escreverRegistro } from './registro';

/** Passado este tempo, a API é dada como fora do ar (CA-14). Vale também para a leitura do corpo. */
export const ESPERA_DA_API_MS = 5_000;

/** O dado pelo `proxy.ts` à visita em andamento. */
async function codigoDaRequisicao() {
  return (await headers()).get(CABECALHO_DO_CODIGO);
}

/**
 * Para o `.catch` de uma busca: a tela mostra a falha (CA-14), e a causa fica registrada no servidor. Só o
 * código ou o nome do erro: a mensagem pode repetir o que veio da API. `codigo` só para a rota por onde o `proxy.ts` não
 * passa.
 */
export async function registrarFalha(erro: unknown, codigo?: string) {
  let origem = erro;
  while (origem instanceof Error && origem.cause) origem = origem.cause;
  const { name, code } = (origem ?? {}) as { name?: string; code?: string };
  escreverRegistro(codigo ?? (await codigoDaRequisicao()), { falha: String(code ?? name ?? 'desconhecida') });
  return 'falha' as const;
}

/** Sem cache: um anúncio que sai do ar some na visita seguinte. A API recebe o código desta requisição. */
export async function pedirAApi(
  caminho: string,
  { metodo, cabecalhos, corpo }: { metodo?: 'POST' | 'PATCH' | 'PUT'; cabecalhos?: Record<string, string>; corpo?: object } = {},
): Promise<Response> {
  const codigo = await codigoDaRequisicao();
  return fetch(urlDaApi(caminho), {
    method: metodo,
    cache: 'no-store',
    headers: {
      ...cabecalhos,
      ...(corpo && { 'content-type': 'application/json' }),
      ...(codigo && { [CABECALHO_DO_CODIGO]: codigo }),
    },
    body: corpo && JSON.stringify(corpo),
    signal: AbortSignal.timeout(ESPERA_DA_API_MS),
  });
}

/** O código deixa o status no registro da falha. */
export function respostaInesperada(status: number, rota: string) {
  return Object.assign(new Error(`A API respondeu ${status} em ${rota}`), { code: `HTTP_${status}` });
}

/** Lida a cada pedido, e não no build: a mesma imagem serve a qualquer endereço. */
export function urlDaApi(caminho: string): string {
  const base = process.env.API_URL;
  if (!base) throw new Error('Variável de ambiente ausente: API_URL (ver .env.example)');
  return `${base}${caminho}`;
}

/** Só os dois campos: o ponto de partida também pode trazer a cidade e a UF. Sem ponto, nenhum parâmetro. */
export const parametrosDoPonto = (ponto?: Ponto) =>
  new URLSearchParams(ponto && { latitude: String(ponto.latitude), longitude: String(ponto.longitude) });

/**
 * `null` quando a API não entende o pedido (CA-06); lança quando ela falha ou demora.
 */
export async function buscarLista({
  tipo,
  cursor,
  raio,
  ponto,
}: { tipo?: Tipo; cursor?: string; raio?: Raio; ponto?: Ponto } = {}): Promise<PaginaDeAnuncios | null> {
  const busca = parametrosDoPonto(ponto);
  if (tipo !== undefined) busca.set('tipo', tipo);
  if (cursor !== undefined) busca.set('cursor', cursor);
  if (ponto && raio !== undefined) busca.set('raio', String(raio));
  const resposta = await pedirAApi(`/anuncios?${busca}`);
  if (resposta.status === 400) return null;
  if (!resposta.ok) throw respostaInesperada(resposta.status, '/anuncios');
  return paginaDeAnunciosSchema.parse(await resposta.json());
}
