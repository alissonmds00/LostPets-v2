import { urlDoAnuncio } from '@/anuncios/rotas';

/** "Quem pediu o contato" de um anúncio. */
export const urlDeQuemPediu = (id: string): string => `${urlDoAnuncio(id)}/pedidos`;

export const urlDeMaisPedidos = (id: string, cursor: string): string =>
  `${urlDeQuemPediu(id)}?${new URLSearchParams({ cursor })}`;
