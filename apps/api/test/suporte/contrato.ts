// Nomes de campo SUPOSTOS: a spec define o que sai na resposta, não como cada campo se chama.
// O ticket que criar `packages/contracts` ajusta só este arquivo (ou passa a importar de lá).

export type Tipo = 'perdido' | 'encontrado' | 'doacao';
export type Especie = 'cachorro' | 'gato' | 'outro';
export type Porte = 'pequeno' | 'medio' | 'grande';
export type Sexo = 'macho' | 'femea';

export interface ItemDaLista {
  id: string;
  tipo: Tipo;
  titulo: string;
  especie: Especie;
  fotoPrincipal: string;
  bairro: string;
  cidade: string;
  uf: string;
  dataDoOcorrido?: string;
  publicadoEm: string;
}

export interface PaginaDeAnuncios {
  itens: ItemDaLista[];
  proximoCursor?: string;
}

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
