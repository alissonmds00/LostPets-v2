import 'server-only';
import { detalheDoAnuncioSchema, idDoAnuncioSchema, type DetalheDoAnuncio } from '@lost-pets/contracts';
import { urlDaApi } from './api';

/** `null` quando o anúncio não está disponível (CA-08). Sem cache, como a lista. */
export async function buscarDetalhe(id: string): Promise<DetalheDoAnuncio | null> {
  // Um id malformado nem vira endereço: poderia apontar para outro caminho da API.
  if (!idDoAnuncioSchema.safeParse(id).success) return null;

  const resposta = await fetch(urlDaApi(`/anuncios/${id}`), { cache: 'no-store' });
  if (resposta.status === 404) return null;
  if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status} em /anuncios/{id}`);
  return detalheDoAnuncioSchema.parse(await resposta.json());
}
