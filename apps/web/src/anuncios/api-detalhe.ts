import 'server-only';
import { detalheDoAnuncioSchema, idDoAnuncioSchema, type DetalheDoAnuncio } from '@lost-pets/contracts';
import { cache } from 'react';
import { pedirAApi, respostaInesperada } from './api';

/**
 * `null` quando o anúncio não está disponível (CA-08). Sem cache entre visitas, como a lista; o `cache`
 * do React só faz a página e os metadados dela dividirem a mesma consulta.
 */
export const buscarDetalhe = cache(async (id: string): Promise<DetalheDoAnuncio | null> => {
  // Um id malformado nem vira endereço: poderia apontar para outro caminho da API.
  if (!idDoAnuncioSchema.safeParse(id).success) return null;

  const resposta = await pedirAApi(`/anuncios/${id}`);
  if (resposta.status === 404) return null;
  if (!resposta.ok) throw respostaInesperada(resposta.status, '/anuncios/{id}');
  return detalheDoAnuncioSchema.parse(await resposta.json());
});
