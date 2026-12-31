import 'server-only';
import { contatoLiberadoSchema, idDoAnuncioSchema, type ContatoLiberado } from '@lost-pets/contracts';
import { pedirAApi, registrarFalha, respostaInesperada } from '@/anuncios/api';
import { cookieDeSessao, origemDoNavegador } from '@/identidade/api';

export type RespostaDoPedido = { em: 'liberado'; contato: ContatoLiberado } | { em: 'falha' };

/** Pede ou revê: é a mesma operação. Na falha, a causa fica no registro, sem o corpo da resposta. */
export async function pedirContatoNaApi(id: string): Promise<RespostaDoPedido> {
  // Um id malformado nem vira endereço: poderia apontar para outro caminho da API.
  if (!idDoAnuncioSchema.safeParse(id).success) return { em: 'falha' };
  try {
    const cookie = await cookieDeSessao();
    const resposta = await pedirAApi(`/anuncios/${id}/contato`, {
      metodo: 'POST',
      cabecalhos: { ...(cookie && { cookie }), ...(await origemDoNavegador()) },
    });
    if (!resposta.ok) throw respostaInesperada(resposta.status, '/anuncios/{id}/contato');
    return { em: 'liberado', contato: contatoLiberadoSchema.parse(await resposta.json()) };
  } catch (erro) {
    return { em: await registrarFalha(erro) };
  }
}
