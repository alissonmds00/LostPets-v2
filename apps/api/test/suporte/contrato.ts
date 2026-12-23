// Contrato visto pelos testes. O que já existe em `packages/contracts` vem de lá; os campos
// abaixo ainda são SUPOSTOS, e o ticket que criar cada esquema passa a importá-lo.
export type {
  DetalheDoAnuncio,
  ErroDaApi as CorpoDeErro,
  Especie,
  ItemDaLista,
  PaginaDeAnuncios,
  Porte,
  Sexo,
  Tipo,
} from '@lost-pets/contracts';

/**
 * Cursor bem formado que aponta para a posição dada, sem ter saído da API (CA-06).
 * TODO(ticket da lista): montar no formato que a implementação escolher.
 */
export function montarCursor(_publicadoEm: string, _id: string): string {
  throw new Error('TODO: formato do cursor ainda não definido');
}

/** Campo que carrega o código da requisição em cada linha de log estruturado. */
export const CAMPO_DO_CODIGO_NO_LOG = 'codigoDaRequisicao';
