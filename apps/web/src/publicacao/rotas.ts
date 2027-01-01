import { urlDoAnuncio } from '@/anuncios/rotas';

export const PUBLICAR = '/publicar';
/** Recebe o envio do navegador e o repassa à API. Fica fora do `matcher` do `proxy.ts`. */
export const ENVIO = `${PUBLICAR}/envio`;

export const MEUS_ANUNCIOS = '/meus-anuncios';
export const urlDeMeusAnuncios = (cursor: string): string => `${MEUS_ANUNCIOS}?${new URLSearchParams({ cursor })}`;

/** Para onde a publicação e a edição com foto nova levam, enquanto as fotos são conferidas (CA-106). */
export const urlDaEspera = (id: string): string => `${urlDoAnuncio(id)}/espera`;
export const urlDeEditar = (id: string): string => `${urlDoAnuncio(id)}/editar`;
export const urlDeEncerrar = (id: string): string => `${urlDoAnuncio(id)}/encerrar`;
/** Como `ENVIO`, para a edição. */
export const urlDoEnvioDaEdicao = (id: string): string => `${urlDeEditar(id)}/envio`;
