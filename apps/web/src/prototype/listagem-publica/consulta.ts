import { anunciosDeExemplo } from './dados';
import { TIPOS, type Anuncio, type ItemDaLista, type Tipo } from './tipos';

export const LIMITE = 20;

export interface ParteDaLista {
  itens: ItemDaLista[];
  proximoCursor?: string;
}

/** Imita a demora da rede, para que os estados de andamento apareçam. */
export function esperar(ms: number): Promise<void> {
  return new Promise((resolver) => setTimeout(resolver, ms));
}

export function ehTipo(valor: unknown): valor is Tipo {
  return TIPOS.some((t) => t === valor);
}

function paraItem(a: Anuncio): ItemDaLista {
  const { id, tipo, titulo, especie, bairro, cidade, uf, dataDoOcorrido, publicadoEm } = a;
  const fotoPrincipal = a.fotos[0] ?? { url: '' };
  return { id, tipo, titulo, especie, bairro, cidade, uf, dataDoOcorrido, publicadoEm, fotoPrincipal };
}

/** Devolve `null` quando o cursor não corresponde a nenhum anúncio. */
export function listar(tipo?: Tipo, cursor?: string): ParteDaLista | null {
  const todos = anunciosDeExemplo().filter((a) => !tipo || a.tipo === tipo);
  let inicio = 0;
  if (cursor) {
    const posicao = todos.findIndex((a) => a.id === cursor);
    if (posicao < 0) return null;
    inicio = posicao + 1;
  }
  const itens = todos.slice(inicio, inicio + LIMITE).map(paraItem);
  const temMais = inicio + LIMITE < todos.length;
  return { itens, proximoCursor: temMais ? itens.at(-1)?.id : undefined };
}

export function obter(id: string): Anuncio | undefined {
  return anunciosDeExemplo().find((a) => a.id === id);
}
