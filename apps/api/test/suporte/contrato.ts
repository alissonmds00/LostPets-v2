// Contrato visto pelos testes. O que já existe em `packages/contracts` vem de lá; os campos
// abaixo ainda são SUPOSTOS, e o ticket que criar cada esquema passa a importá-lo.
import type { Especie, Porte, Sexo, Tipo } from '@lost-pets/contracts';

export type { Especie, ItemDaLista, PaginaDeAnuncios, Porte, Sexo, Tipo } from '@lost-pets/contracts';

export interface DetalheDoAnuncio {
  id: string;
  tipo: Tipo;
  titulo: string;
  descricao: string;
  especie: Especie;
  fotos: string[];
  bairro: string;
  cidade: string;
  uf: string;
  nome?: string;
  sexo?: Sexo;
  porte?: Porte;
  cor?: string;
  pontoDeReferencia?: string;
  dataDoOcorrido?: string;
  publicadoEm: string;
}

export interface CorpoDeErro {
  codigo: string;
  mensagem: string;
  codigoDaRequisicao: string;
}

/**
 * Cursor bem formado que aponta para a posição dada, sem ter saído da API (CA-06).
 * TODO(ticket da lista): montar no formato que a implementação escolher.
 */
export function montarCursor(_publicadoEm: string, _id: string): string {
  throw new Error('TODO: formato do cursor ainda não definido');
}

/** Campo que carrega o código da requisição em cada linha de log estruturado. */
export const CAMPO_DO_CODIGO_NO_LOG = 'codigoDaRequisicao';
