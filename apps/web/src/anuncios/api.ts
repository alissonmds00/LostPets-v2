import 'server-only';
import { paginaDeAnunciosSchema, type PaginaDeAnuncios, type Tipo } from '@lost-pets/contracts';

/** Lida a cada pedido, e não no build: a mesma imagem serve a qualquer endereço. */
export function urlDaApi(caminho: string): string {
  const base = process.env.API_URL;
  if (!base) throw new Error('Variável de ambiente ausente: API_URL (ver .env.example)');
  return `${base}${caminho}`;
}

/**
 * `null` quando a API não entende o pedido (CA-06). Sem cache: um anúncio que sai do ar some na visita
 * seguinte.
 */
export async function buscarLista({ tipo, cursor }: { tipo?: Tipo; cursor?: string } = {}): Promise<PaginaDeAnuncios | null> {
  const busca = new URLSearchParams();
  if (tipo !== undefined) busca.set('tipo', tipo);
  if (cursor !== undefined) busca.set('cursor', cursor);
  const resposta = await fetch(urlDaApi(`/anuncios?${busca}`), { cache: 'no-store' });
  if (resposta.status === 400) return null;
  if (!resposta.ok) throw new Error(`A API respondeu ${resposta.status} em /anuncios`);
  return paginaDeAnunciosSchema.parse(await resposta.json());
}
