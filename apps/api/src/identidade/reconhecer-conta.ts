// A conta é reconhecida só pelo identificador do Google (CA-22).
import { APIError } from 'better-auth/api';
import { and, eq, ne, sql } from 'drizzle-orm';
import type { Banco } from '../banco/banco.module.js';
import { conta, credencial } from './esquema.js';

/**
 * O erro que a biblioteca leva a Entrar quando o identificador é novo e o e-mail já é de uma conta. A recusa da troca
 * de e-mail usa o mesmo: para a pessoa, o e-mail é de outra conta.
 */
export const EMAIL_DE_OUTRA_CONTA = 'account_not_linked';

/**
 * Na criação de uma conta, diz se o e-mail já é da conta de outra pessoa. Dois primeiros logins simultâneos passam
 * juntos pela busca da biblioteca, e o segundo só veria a falha do índice, sem motivo nem auditoria (CA-22, CA-32). A
 * trava, solta no fim da transação, põe um atrás do outro.
 */
export async function emailDeOutraPessoa(
  transacao: Pick<Banco, 'execute' | 'select'>,
  email: string,
  identificador: string,
): Promise<boolean> {
  await transacao.execute(sql`select pg_advisory_xact_lock(hashtextextended(${email}, 0))`);
  const donos = await transacao
    .select({ identificador: credencial.identificador })
    .from(conta)
    .innerJoin(credencial, and(eq(credencial.contaId, conta.id), eq(credencial.provedor, 'google')))
    .where(eq(conta.email, email));
  // A mesma pessoa em dois retornos não é outra: o índice barra a segunda conta.
  return donos.length > 0 && !donos.some((dono) => dono.identificador === identificador);
}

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
