import { and, desc, eq, gt } from 'drizzle-orm';
import type { Banco } from '../banco/banco.module.js';
import { pedidoDeContato } from './esquema.js';

const DIA_MS = 24 * 60 * 60 * 1000;

/**
 * `undefined` enquanto a conta couber nos dois limites; senão, o momento em que os dois permitem (CA-87). As janelas
 * são corridas, contadas de cada pedido, e só há pedido para o que foi liberado.
 */
export async function proximaVagaDeContato(
  transacao: Pick<Banco, 'select'>,
  contaId: string,
  limite: { em24Horas: number; em30Dias: number },
): Promise<Date | undefined> {
  let vaga: Date | undefined;
  for (const [quantos, janela] of [[limite.em24Horas, DIA_MS], [limite.em30Dias, 30 * DIA_MS]] as const) {
    // Do mais novo para o mais antigo, o que completa o limite é o que precisa sair da janela.
    const [queOcupa] = await transacao
      .select({ pedidoEm: pedidoDeContato.pedidoEm })
      .from(pedidoDeContato)
      .where(and(eq(pedidoDeContato.contaId, contaId), gt(pedidoDeContato.pedidoEm, new Date(Date.now() - janela))))
      .orderBy(desc(pedidoDeContato.pedidoEm))
      .offset(quantos - 1)
      .limit(1);
    const livre = queOcupa && new Date(queOcupa.pedidoEm.getTime() + janela);
    if (livre && (!vaga || livre > vaga)) vaga = livre;
  }
  return vaga;
}
