'use server';

import { cepConsultadoSchema, type CepConsultado } from '@lost-pets/contracts';
import { pedirAApi, registrarFalha, respostaInesperada } from '@/anuncios/api';
import { cookieDeSessao, origemDoNavegador } from '@/identidade/api';

/** Pedida pelo navegador. Quem valida o CEP é a API. */
export async function consultarCep(cep: string): Promise<CepConsultado | 'nao-encontrado' | 'falha'> {
  try {
    const cookie = await cookieDeSessao();
    const resposta = await pedirAApi('/localizacao/cep', {
      metodo: 'POST',
      cabecalhos: { ...(cookie && { cookie }), ...(await origemDoNavegador()) },
      corpo: { cep },
    });
    if (resposta.status === 404) return 'nao-encontrado';
    if (!resposta.ok) throw respostaInesperada(resposta.status, '/localizacao/cep');
    return cepConsultadoSchema.parse(await resposta.json());
  } catch (erro) {
    return registrarFalha(erro);
  }
}
