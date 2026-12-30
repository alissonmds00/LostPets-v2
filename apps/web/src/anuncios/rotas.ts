import type { Raio, Tipo } from '@lost-pets/contracts';

export const RAIZ = '/';

export function urlDaLista(p: { tipo?: Tipo; raio?: Raio; cursor?: string } = {}): string {
  const busca = new URLSearchParams();
  for (const [chave, valor] of Object.entries(p)) if (valor) busca.set(chave, String(valor));
  const texto = busca.toString();
  return texto ? `${RAIZ}?${texto}` : RAIZ;
}

export function urlDoAnuncio(id: string): string {
  return `/anuncios/${id}`;
}
