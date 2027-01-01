import 'server-only';
import {
  erroDaApiSchema,
  idDoAnuncioSchema,
  paginaDaFilaSchema,
  quantidadeNaFilaSchema,
  type PaginaDaFila,
  type PedidoDeLiberacao,
  type PedidoDeSuspensao,
} from '@lost-pets/contracts';
import { cache } from 'react';
import { pedirAApi, registrarFalha, respostaInesperada } from '@/anuncios/api';
import { cookieDeSessao, origemDoNavegador } from '@/identidade/api';

/**
 * Uma parte da fila: a primeira ou, com o cursor, a que segue. `'nao-existe'` para quem não é administrador, com ou sem
 * sessão (CA-104). O título e a página dividem a mesma consulta.
 */
export const buscarFila = cache(
  async (cursor?: string): Promise<PaginaDaFila | 'nao-existe' | 'falta-aceite' | 'endereco-invalido' | 'falha'> => {
    const cookie = await cookieDeSessao();
    if (!cookie) return 'nao-existe';
    try {
      const busca = cursor === undefined ? '' : `?${new URLSearchParams({ cursor })}`;
      const resposta = await pedirAApi(`/moderacao/anuncios${busca}`, { cabecalhos: { cookie } });
      if (resposta.status === 404) return 'nao-existe';
      if (resposta.status === 403) return 'falta-aceite';
      if (resposta.status === 400) return 'endereco-invalido';
      if (!resposta.ok) throw respostaInesperada(resposta.status, '/moderacao/anuncios');
      return paginaDaFilaSchema.parse(await resposta.json());
    } catch (erro) {
      return registrarFalha(erro);
    }
  },
);

/** Quantos anúncios esperam o administrador. `undefined` na falha, com a causa no registro. */
export async function buscarQuantidade(): Promise<number | undefined> {
  try {
    const cookie = await cookieDeSessao();
    const resposta = await pedirAApi('/moderacao/anuncios/quantidade', { cabecalhos: cookie ? { cookie } : {} });
    if (!resposta.ok) throw respostaInesperada(resposta.status, '/moderacao/anuncios/quantidade');
    return quantidadeNaFilaSchema.parse(await resposta.json()).quantidade;
  } catch (erro) {
    await registrarFalha(erro);
    return undefined;
  }
}

/** `'falha'` também quando o anúncio mudou ou o resultado é desconhecido: repetir é seguro, só a primeira decisão vale. */
export async function gravarDecisao(
  id: string,
  decisao: 'liberacao' | 'suspensao',
  pedido: PedidoDeLiberacao | PedidoDeSuspensao,
): Promise<'decidido' | 'nao-existe' | 'falta-aceite' | 'falha'> {
  // Um id malformado nem vira endereço: poderia apontar para outro caminho da API.
  if (!idDoAnuncioSchema.safeParse(id).success) return 'falha';
  const cookie = await cookieDeSessao();
  if (!cookie) return 'nao-existe';
  try {
    const resposta = await pedirAApi(`/moderacao/anuncios/${id}/${decisao}`, {
      metodo: 'POST',
      cabecalhos: { cookie, ...(await origemDoNavegador()) },
      corpo: pedido,
    });
    if (resposta.ok) return 'decidido';
    if (resposta.status === 404) return 'nao-existe';
    // O outro 403 é o pedido vindo de outro site.
    if (resposta.status === 403 && erroDaApiSchema.parse(await resposta.json()).codigo === 'falta_aceite') {
      return 'falta-aceite';
    }
    throw respostaInesperada(resposta.status, `/moderacao/anuncios/{id}/${decisao}`);
  } catch (erro) {
    return registrarFalha(erro);
  }
}
