import 'server-only';
import { erroDaApiSchema, idDoAnuncioSchema, paginaDePedidosSchema, type PaginaDePedidos } from '@lost-pets/contracts';
import { pedirAApi, registrarFalha, respostaInesperada } from '@/anuncios/api';
import { cookieDeSessao } from '@/identidade/api';

/** A lista de quem pediu. Na falha, a causa fica no registro. */
export async function buscarQuemPediu(
  id: string,
  cursor?: string,
): Promise<PaginaDePedidos | 'endereco-invalido' | 'nao-existe' | 'de-outra-conta' | 'sem-sessao' | 'falta-aceite' | 'falha'> {
  if (!idDoAnuncioSchema.safeParse(id).success) return 'nao-existe';
  try {
    const cookie = await cookieDeSessao();
    const busca = cursor === undefined ? '' : `?${new URLSearchParams({ cursor })}`;
    const resposta = await pedirAApi(`/conta/anuncios/${id}/pedidos${busca}`, { cabecalhos: cookie ? { cookie } : {} });
    if (resposta.status === 400) return 'endereco-invalido';
    if (resposta.status === 404) return 'nao-existe';
    if (resposta.status === 401) return 'sem-sessao';
    if (resposta.status === 403) {
      const { codigo } = erroDaApiSchema.parse(await resposta.json());
      if (codigo === 'falta_aceite') return 'falta-aceite';
      if (codigo === 'anuncio_de_outra_conta') return 'de-outra-conta';
    }
    if (!resposta.ok) throw respostaInesperada(resposta.status, '/conta/anuncios/{id}/pedidos');
    return paginaDePedidosSchema.parse(await resposta.json());
  } catch (erro) {
    return registrarFalha(erro);
  }
}
