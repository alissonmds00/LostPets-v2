'use server';

import {
  cepConsultadoSchema,
  cidadeSugeridaSchema,
  erroDaApiSchema,
  type CepConsultado,
  type CidadeSugerida,
  type Ponto,
} from '@lost-pets/contracts';
import { pedirAApi, registrarFalha, respostaInesperada } from '@/anuncios/api';
import { cookieDeSessao, origemDoNavegador } from '@/identidade/api';
import type { SemAcesso } from '../tipos';

async function postar(caminho: string, corpo: object) {
  const cookie = await cookieDeSessao();
  return pedirAApi(caminho, {
    metodo: 'POST',
    cabecalhos: { ...(cookie && { cookie }), ...(await origemDoNavegador()) },
    corpo,
  });
}

async function recusaDeAcesso(resposta: Response): Promise<SemAcesso | undefined> {
  if (resposta.status === 401) return 'sessao-vencida';
  // O outro 403 é o pedido vindo de outro site.
  if (resposta.status === 403 && erroDaApiSchema.parse(await resposta.json()).codigo === 'falta_aceite') {
    return 'falta-aceite';
  }
}

/** Pedida pelo navegador. Quem valida o CEP é a API. */
export async function consultarCep(
  cep: string,
): Promise<CepConsultado | 'nao-encontrado' | 'limite' | SemAcesso | 'falha'> {
  try {
    const resposta = await postar('/localizacao/cep', { cep });
    if (resposta.status === 404) return 'nao-encontrado';
    if (resposta.status === 429) return 'limite';
    const recusa = await recusaDeAcesso(resposta);
    if (recusa) return recusa;
    if (!resposta.ok) throw respostaInesperada(resposta.status, '/localizacao/cep');
    return cepConsultadoSchema.parse(await resposta.json());
  } catch (erro) {
    return registrarFalha(erro);
  }
}

/** A cidade do CEP mais próximo, para preencher o formulário (CA-61). */
export async function sugerirCidade(ponto: Ponto): Promise<CidadeSugerida | SemAcesso | 'falha'> {
  try {
    const resposta = await postar('/localizacao/cidade', ponto);
    const recusa = await recusaDeAcesso(resposta);
    if (recusa) return recusa;
    if (!resposta.ok) throw respostaInesperada(resposta.status, '/localizacao/cidade');
    return cidadeSugeridaSchema.parse(await resposta.json());
  } catch (erro) {
    return registrarFalha(erro);
  }
}
