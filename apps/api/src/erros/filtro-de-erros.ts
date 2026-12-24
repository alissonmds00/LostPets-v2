import type { CodigoDeErro, ErroDaApi } from '@lost-pets/contracts';
import { Catch, HttpException, Logger, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { bancoIndisponivel } from '../banco/indisponivel.js';
import { Recusa } from './recusa.js';

const ERROS = {
  400: ['requisicao_invalida', 'Não entendemos o pedido.'],
  404: ['nao_encontrado', 'Não encontramos o que você pediu.'],
  500: ['erro_interno', 'Algo falhou do nosso lado. Tente de novo.'],
  503: ['indisponivel', 'O serviço está indisponível no momento. Tente de novo.'],
} as const satisfies Record<number, readonly [CodigoDeErro, string]>;

/** Erros que não são do Nest, como os de leitura do corpo, trazem o `status` na própria exceção. */
function statusDe(excecao: unknown): keyof typeof ERROS {
  const status =
    excecao instanceof HttpException ? excecao.getStatus() : (excecao as { status?: unknown } | null)?.status;
  // Um caminho que nem se decodifica não nomeia anúncio algum: é o mesmo 404 (CA-08).
  // O adaptador do Express embrulha o `URIError` em um 400.
  if (excecao instanceof HttpException && excecao.cause instanceof URIError) return 404;
  if (status === 404 || status === 503) return status;
  if (bancoIndisponivel(excecao)) return 503;
  return typeof status === 'number' && status >= 400 && status < 500 ? 400 : 500;
}

/**
 * Toda falha sai no mesmo formato. A mensagem da exceção fica de fora: ela pode citar o banco,
 * o caminho pedido ou um dado do anúncio.
 */
@Catch()
export class FiltroDeErros implements ExceptionFilter {
  private readonly logger = new Logger('Erro');

  constructor(private readonly adaptador: HttpAdapterHost) {}

  catch(excecao: unknown, host: ArgumentsHost): void {
    const contexto = host.switchToHttp();
    const recusa = excecao instanceof Recusa ? excecao : undefined;
    const status = recusa ? recusa.getStatus() : statusDe(excecao);
    // Só o nome e o código: a mensagem do banco pode repetir valores gravados.
    if (status >= 500) {
      // O erro do banco vem embrulhado: o código está na causa mais funda.
      let origem = excecao;
      while (origem instanceof Error && origem.cause) origem = origem.cause;
      const { name, code } = (origem ?? {}) as { name?: string; code?: string };
      const falha = status === 503 ? 'Serviço indisponível' : 'Falha não tratada';
      this.logger.error(`${falha} (${code ?? name ?? 'desconhecida'})`);
    }
    const [codigo, mensagem] = recusa ? [recusa.codigo, recusa.message] : ERROS[statusDe(excecao)];
    const corpo: ErroDaApi = {
      codigo,
      mensagem,
      // Dado por `registrarRequisicoes`, que vem antes de qualquer rota.
      codigoDaRequisicao: contexto.getRequest<{ id: string }>().id,
    };
    this.adaptador.httpAdapter.reply(contexto.getResponse(), corpo, status);
  }
}
