import 'server-only';
import { paginaDaFilaSchema, type PaginaDaFila } from '@lost-pets/contracts';
import { cache } from 'react';
import { pedirAApi, respostaInesperada } from '@/anuncios/api';
import { cookieDeSessao } from '@/identidade/api';

/** `'nao-existe'` para quem não é administrador, com ou sem sessão (CA-104). O título e a página dividem a mesma consulta. */
export const buscarFila = cache(async (): Promise<PaginaDaFila | 'nao-existe' | 'falta-aceite'> => {
  const cookie = await cookieDeSessao();
  if (!cookie) return 'nao-existe';
  const resposta = await pedirAApi('/moderacao/anuncios', { cabecalhos: { cookie } });
  if (resposta.status === 404) return 'nao-existe';
  if (resposta.status === 403) return 'falta-aceite';
  if (!resposta.ok) throw respostaInesperada(resposta.status, '/moderacao/anuncios');
  return paginaDaFilaSchema.parse(await resposta.json());
});
