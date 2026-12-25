import { ServiceUnavailableException } from '@nestjs/common';
import type { Banco } from '../banco/banco.module.js';
import { registroDeAuditoria, type Acao, type Resultado } from './esquema.js';

export interface NovoRegistro {
  /** `null` quando a conta não é conhecida. */
  contaId: string | null;
  /** Só nas ações sobre um anúncio. */
  anuncioId?: string;
  acao: Acao;
  resultado: Resultado;
  codigoDaRequisicao: string;
}

/**
 * Grava na transação de quem chama: se o registro falha, a exceção desfaz também a ação. Só o login passa o próprio
 * banco, porque o registro dele vem antes da sessão. Qualquer que seja a causa, quem pediu recebe 503 (CA-33).
 */
export async function registrarAuditoria(transacao: Pick<Banco, 'insert'>, registro: NovoRegistro): Promise<void> {
  try {
    await transacao.insert(registroDeAuditoria).values({ ...registro, momento: new Date() });
  } catch (erro) {
    throw new ServiceUnavailableException(undefined, { cause: erro });
  }
}
