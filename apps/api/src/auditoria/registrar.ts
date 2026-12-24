import type { Banco } from '../banco/banco.module.js';
import { registroDeAuditoria, type Acao, type Resultado } from './esquema.js';

export interface NovoRegistro {
  /** `null` quando a conta não é conhecida. */
  contaId: string | null;
  acao: Acao;
  resultado: Resultado;
  codigoDaRequisicao: string;
}

/**
 * Grava na transação de quem chama: se o registro falha, a exceção desfaz também a ação. Só o login passa o próprio
 * banco, porque o registro dele vem antes da sessão.
 */
export async function registrarAuditoria(transacao: Pick<Banco, 'insert'>, registro: NovoRegistro): Promise<void> {
  await transacao.insert(registroDeAuditoria).values({ ...registro, momento: new Date() });
}
