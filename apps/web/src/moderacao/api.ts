import 'server-only';
import { paginaDaFilaSchema, quantidadeNaFilaSchema, type PaginaDaFila } from '@lost-pets/contracts';
import { cache } from 'react';
import { pedirAApi, registrarFalha, respostaInesperada } from '@/anuncios/api';
import { cookieDeSessao } from '@/identidade/api';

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
