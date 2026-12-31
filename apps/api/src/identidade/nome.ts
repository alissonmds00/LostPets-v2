import { NOME_MAXIMO, nomeValido } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { and, eq, ne } from 'drizzle-orm';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { emTransacao } from '../banco/transacao.js';
import { conta } from './esquema.js';

const NOME_SEM_NOME = 'Usuário';

/** O nome da conta nova: o do Google, ajustado para caber na regra. Depois disso, quem o muda é a pessoa (CA-20). */
export function nomeDaContaNova(doGoogle: string | undefined): string {
  const nome = [...(doGoogle ?? '').replaceAll('\0', '').trim()].slice(0, NOME_MAXIMO).join('').trimEnd();
  return nomeValido(nome) ? nome : NOME_SEM_NOME;
}

@Injectable()
export class Nomes {
  constructor(@Inject(BANCO) private readonly banco: Banco) {}

  /** O registro não guarda o nome. Repetir o mesmo nome não muda nada, e não registra. */
  async alterar(contaId: string, nome: string, codigoDaRequisicao: string): Promise<void> {
    await emTransacao(this.banco, 0, async (transacao) => {
      const alteradas = await transacao
        .update(conta)
        .set({ nome, atualizadaEm: new Date() })
        .where(and(eq(conta.id, contaId), ne(conta.nome, nome)))
        .returning({ id: conta.id });
      if (alteradas.length === 0) return;
      await registrarAuditoria(transacao, { contaId, acao: 'nome_alterado', resultado: 'sucesso', codigoDaRequisicao });
    });
  }
}
