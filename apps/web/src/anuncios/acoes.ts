'use server';

import {
  cepDeBuscaSchema,
  erroDaApiSchema,
  type CepDeBusca,
  type PaginaDeAnuncios,
  type Ponto,
} from '@lost-pets/contracts';
import { buscarLista, pedirAApi, registrarFalha, respostaInesperada } from './api';
import type { Busca } from './componentes/busca';

/** A parte seguinte, pedida pelo navegador. Quem valida a busca e o cursor é a API. */
export async function buscarParteSeguinte(cursor: string, { tipo, raio, ponto }: Busca): Promise<PaginaDeAnuncios> {
  const parte = await buscarLista({ tipo, cursor, raio, ponto });
  if (!parte) throw new Error('A API recusou o pedido da parte seguinte');
  return parte;
}

/** Antes de trocar o cookie: quem diz se o ponto do aparelho fica no Brasil é a API, ao pedir a lista (CA-68). */
export async function conferirPonto({ latitude, longitude }: Ponto): Promise<'dentro' | 'fora' | 'falha'> {
  const ponto = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude) });
  try {
    const resposta = await pedirAApi(`/anuncios?${ponto}`);
    if (resposta.ok) return 'dentro';
    if (resposta.status === 400 && erroDaApiSchema.parse(await resposta.json()).codigo === 'ponto_fora_do_brasil') {
      return 'fora';
    }
    throw respostaInesperada(resposta.status, '/anuncios');
  } catch (erro) {
    return registrarFalha(erro);
  }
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
