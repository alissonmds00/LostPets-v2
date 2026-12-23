import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { CABECALHO_DO_CODIGO, CAMPO_DO_CODIGO_NO_LOG, codigoDaRequisicaoSchema } from '@lost-pets/contracts';
import type { Logger } from 'pino';

/**
 * Uma linha por requisição (CA-19), com campos escolhidos um a um: a requisição inteira traria o IP, os
 * cabeçalhos e os valores da consulta. Vem antes das rotas, para registrar até o caminho que elas recusam.
 */
export function registrarRequisicoes(log: Logger) {
  return (pedido: IncomingMessage & { id?: string }, resposta: ServerResponse, seguir: () => void) => {
    const inicio = performance.now();
    // O do web, quando vem: a visita é seguida pelo mesmo código nos dois.
    const recebido = codigoDaRequisicaoSchema.safeParse(pedido.headers[CABECALHO_DO_CODIGO]);
    const codigo = recebido.success ? recebido.data : randomUUID();
    // O nestjs-pino e o filtro de erros usam este.
    pedido.id = codigo;
    const caminho = pedido.url!.split('?', 1)[0];

    const registrar = () => {
      resposta.off('finish', registrar).off('close', registrar);
      log.info(
        {
          [CAMPO_DO_CODIGO_NO_LOG]: codigo,
          metodo: pedido.method,
          caminho,
          status: resposta.statusCode,
          duracaoMs: Math.round(performance.now() - inicio),
        },
        'requisição',
      );
    };
    resposta.on('finish', registrar).on('close', registrar);
    seguir();
  };
}
