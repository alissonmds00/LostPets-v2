import { z } from 'zod';

/** Cabeçalho em que o web repassa à API o código da requisição (CA-19). */
export const CABECALHO_DO_CODIGO = 'x-codigo-da-requisicao';

/** Nome do campo nas linhas de log da API e do web. */
export const CAMPO_DO_CODIGO_NO_LOG = 'codigoDaRequisicao';

/** Só um UUID é aceito de fora: o cabeçalho não leva texto livre para o log. */
export const codigoDaRequisicaoSchema = z.uuid();
