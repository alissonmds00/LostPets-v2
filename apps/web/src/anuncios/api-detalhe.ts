import 'server-only';
import { detalheDoAnuncioSchema, idDoAnuncioSchema, type DetalheDoAnuncio } from '@lost-pets/contracts';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { pedirAApi, respostaInesperada } from './api';
import { COOKIE_DO_PONTO } from './cookie-do-ponto';
import { lerPontoDePartida } from './ponto-de-partida';

/**
 * `null` quando o anúncio não está disponível (CA-08). Sem cache entre visitas, como a lista; o `cache`
 * do React só faz a página e os metadados dela dividirem a mesma consulta.
 * O ponto de partida vem do cookie, e com ele a distância (CA-71).
 */
export const buscarDetalhe = cache(async (id: string): Promise<DetalheDoAnuncio | null> => {
  // Um id malformado nem vira endereço: poderia apontar para outro caminho da API.
  if (!idDoAnuncioSchema.safeParse(id).success) return null;

  const ponto = lerPontoDePartida((await cookies()).get(COOKIE_DO_PONTO)?.value);
  const busca = ponto ? `?latitude=${ponto.latitude}&longitude=${ponto.longitude}` : '';
  let resposta = await pedirAApi(`/anuncios/${id}${busca}`);
  // Um ponto que a API recusa vale como nenhum: o anúncio abre sem a distância (CA-73).
  if (resposta.status === 400 && ponto) resposta = await pedirAApi(`/anuncios/${id}`);
  if (resposta.status === 404) return null;
  if (!resposta.ok) throw respostaInesperada(resposta.status, '/anuncios/{id}');
  return detalheDoAnuncioSchema.parse(await resposta.json());
});
