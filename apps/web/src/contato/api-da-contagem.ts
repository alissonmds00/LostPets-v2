import 'server-only';
import { quantidadesSchema, type ItemDosProprios, type PaginaDosProprios } from '@lost-pets/contracts';
import { pedirAApi, registrarFalha, respostaInesperada } from '@/anuncios/api';
import { cookieDeSessao } from '@/identidade/api';

/** `pedidos` falta quando a contagem falhou. */
export type ItemComPedidos = ItemDosProprios & { pedidos?: number };
export type PaginaComPedidos = Omit<PaginaDosProprios, 'itens'> & { itens: ItemComPedidos[] };

/** Vazio na falha, com a causa no registro: o resto da tela funciona sem ela (CA-92). */
export async function buscarContagem(ids: string[]): Promise<Record<string, number>> {
  try {
    const cookie = await cookieDeSessao();
    const busca = new URLSearchParams(ids.map((id): [string, string] => ['anuncio', id]));
    const resposta = await pedirAApi(`/conta/pedidos-de-contato?${busca}`, { cabecalhos: cookie ? { cookie } : {} });
    if (!resposta.ok) throw respostaInesperada(resposta.status, '/conta/pedidos-de-contato');
    return quantidadesSchema.parse(await resposta.json()).quantidades;
  } catch (erro) {
    await registrarFalha(erro);
    return {};
  }
}

/** Junta a contagem à parte de "Meus anúncios": `anuncios` não pode chamar o `contato`. */
export async function comPedidos({ itens, proximoCursor }: PaginaDosProprios): Promise<PaginaComPedidos> {
  const contagem = itens.length > 0 ? await buscarContagem(itens.map(({ id }) => id)) : {};
  return { proximoCursor, itens: itens.map((item) => ({ ...item, pedidos: contagem[item.id] })) };
}
