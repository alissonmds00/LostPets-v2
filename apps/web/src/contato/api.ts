import 'server-only';
import {
  contatoLiberadoSchema,
  erroDaApiSchema,
  idDoAnuncioSchema,
  pedidoFeitoSchema,
  type ContatoLiberado,
  type LimiteDeContatos,
} from '@lost-pets/contracts';
import { pedirAApi, registrarFalha, respostaInesperada } from '@/anuncios/api';
import { cookieDeSessao, origemDoNavegador } from '@/identidade/api';

export type RespostaDoPedido =
  | { em: 'liberado'; contato: ContatoLiberado }
  | { em: 'fora-do-ar' }
  | { em: 'proprio' }
  | { em: 'limite'; proximaVaga: string; limite: LimiteDeContatos }
  | { em: 'sem-sessao' }
  | { em: 'falta-aceite' }
  | { em: 'falha' };

/** Pede ou revê: é a mesma operação. Na falha, a causa fica no registro, sem o corpo da resposta. */
export async function pedirContatoNaApi(id: string): Promise<RespostaDoPedido> {
  // Um id malformado nem vira endereço: poderia apontar para outro caminho da API.
  if (!idDoAnuncioSchema.safeParse(id).success) return { em: 'falha' };
  try {
    const cookie = await cookieDeSessao();
    if (!cookie) return { em: 'sem-sessao' };
    const resposta = await pedirAApi(`/anuncios/${id}/contato`, {
      metodo: 'POST',
      cabecalhos: { cookie, ...(await origemDoNavegador()) },
    });
    if (resposta.status === 401) return { em: 'sem-sessao' };
    if (resposta.status === 404) return { em: 'fora-do-ar' };
    if (resposta.status === 403) {
      const { codigo } = erroDaApiSchema.parse(await resposta.json());
      if (codigo === 'falta_aceite') return { em: 'falta-aceite' };
      if (codigo === 'anuncio_proprio') return { em: 'proprio' };
      // O outro 403 é o pedido vindo de outro site.
    }
    if (resposta.status === 429) {
      const { proximaVaga, limiteDeContatos } = erroDaApiSchema.parse(await resposta.json());
      if (proximaVaga && limiteDeContatos) return { em: 'limite', proximaVaga, limite: limiteDeContatos };
    }
    if (!resposta.ok) throw respostaInesperada(resposta.status, '/anuncios/{id}/contato');
    return { em: 'liberado', contato: contatoLiberadoSchema.parse(await resposta.json()) };
  } catch (erro) {
    return { em: await registrarFalha(erro) };
  }
}

/** Sem a resposta, `false`: "Ver contato" serve aos dois casos (CA-88). `id` é o de um anúncio que o detalhe trouxe. */
export async function buscarSeJaPediu(id: string): Promise<boolean> {
  try {
    const cookie = await cookieDeSessao();
    const resposta = await pedirAApi(`/anuncios/${id}/contato/pedido`, { cabecalhos: cookie ? { cookie } : {} });
    if (!resposta.ok) throw respostaInesperada(resposta.status, '/anuncios/{id}/contato/pedido');
    return pedidoFeitoSchema.parse(await resposta.json()).jaPediu;
  } catch (erro) {
    await registrarFalha(erro);
    return false;
  }
}
