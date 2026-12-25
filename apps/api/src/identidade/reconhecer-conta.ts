// A conta é reconhecida só pelo identificador do Google (CA-22).
import { APIError } from 'better-auth/api';
import { and, eq, ne } from 'drizzle-orm';
import type { Banco } from '../banco/banco.module.js';
import { conta } from './esquema.js';

/**
 * O erro que a biblioteca leva a Entrar quando o identificador é novo e o e-mail já é de uma conta. A recusa da troca
 * de e-mail usa o mesmo: para a pessoa, o e-mail é de outra conta.
 */
export const EMAIL_DE_OUTRA_CONTA = 'account_not_linked';

/**
 * Leva à conta o e-mail que o Google informa. Quem decide se ele é de outra conta é o banco, que também vale para dois
 * logins simultâneos. A recusa leva a conta na descrição, para a auditoria.
 */
export async function atualizarEmail(transacao: Pick<Banco, 'update'>, contaId: string, email: string): Promise<void> {
  try {
    await transacao
      .update(conta)
      .set({ email, atualizadaEm: new Date() })
      .where(and(eq(conta.id, contaId), ne(conta.email, email)));
  } catch (erro) {
    const causa = erro instanceof Error ? (erro.cause as { constraint?: string } | undefined) : undefined;
    if (causa?.constraint !== 'conta_email_unico') throw erro;
    throw new APIError('FORBIDDEN', { code: EMAIL_DE_OUTRA_CONTA, message: contaId });
  }
}
