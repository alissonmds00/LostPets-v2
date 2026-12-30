'use server';

import { cepDeBuscaSchema, type CepDeBusca, type PaginaDeAnuncios } from '@lost-pets/contracts';
import { buscarLista, pedirAApi, registrarFalha, respostaInesperada } from './api';
import type { Busca } from './componentes/busca';

/** A parte seguinte, pedida pelo navegador. Quem valida a busca e o cursor é a API. */
export async function buscarParteSeguinte(cursor: string, { tipo, raio, ponto }: Busca): Promise<PaginaDeAnuncios> {
  const parte = await buscarLista({ tipo, cursor, raio, ponto });
  if (!parte) throw new Error('A API recusou o pedido da parte seguinte');
  return parte;
}

/** O ponto de partida de quem informa um CEP, sem conta. Quem valida o CEP é a API. */
export async function consultarCepDeBusca(cep: string): Promise<CepDeBusca | 'nao-encontrado' | 'falha'> {
  const caminho = '/localizacao/cep-de-busca';
  try {
    const resposta = await pedirAApi(caminho, { metodo: 'POST', corpo: { cep } });
    if (resposta.status === 404) return 'nao-encontrado';
    if (!resposta.ok) throw respostaInesperada(resposta.status, caminho);
    return cepDeBuscaSchema.parse(await resposta.json());
  } catch (erro) {
    return registrarFalha(erro);
  }
}
