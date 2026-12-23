import 'server-only';
import { paginaDeAnunciosSchema, type PaginaDeAnuncios } from '@lost-pets/contracts';

/** Lida a cada pedido, e não no build: a mesma imagem serve a qualquer endereço. */
export function urlDaApi(caminho: string): string {
  const base = process.env.API_URL;
  if (!base) throw new Error('Variável de ambiente ausente: API_URL (ver .env.example)');
  return `${base}${caminho}`;
}

/** Sem cache: um anúncio que sai do ar some na visita seguinte. */
export async function buscarLista(): Promise<PaginaDeAnuncios> {
  const resposta = await fetch(urlDaApi('/anuncios'), { cache: 'no-store' });
  if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status} em /anuncios`);
  return paginaDeAnunciosSchema.parse(await resposta.json());
}
