import 'server-only';
import { detalheDoAnuncioSchema, idDoAnuncioSchema, type DetalheDoAnuncio } from '@lost-pets/contracts';
import { cache } from 'react';
import { ESPERA_DA_API_MS, urlDaApi } from './api';

/**
 * `null` quando o anúncio não está disponível (CA-08). Sem cache entre visitas, como a lista; o `cache`
 * do React só faz a página e os metadados dela dividirem a mesma consulta.
 */
export const buscarDetalhe = cache(async (id: string): Promise<DetalheDoAnuncio | null> => {
  // Um id malformado nem vira endereço: poderia apontar para outro caminho da API.
  if (!idDoAnuncioSchema.safeParse(id).success) return null;

  const resposta = await fetch(urlDaApi(`/anuncios/${id}`), {
    cache: 'no-store',
    signal: AbortSignal.timeout(ESPERA_DA_API_MS),
  });
  if (resposta.status === 404) return null;
  if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status} em /anuncios/{id}`);
  return detalheDoAnuncioSchema.parse(await resposta.json());
});
