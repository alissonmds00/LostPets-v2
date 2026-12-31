import { VERSAO_ATUAL_DOS_TERMOS } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { emTransacao } from '../banco/transacao.js';
import { Recusa } from '../erros/recusa.js';
import { aceite, conta, sessao } from './esquema.js';

/** Injetada, para o teste publicar outra. */
@Injectable()
export class VersaoDosTermos {
  atual: string = VERSAO_ATUAL_DOS_TERMOS;
}

@Injectable()
export class Termos {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    private readonly versao: VersaoDosTermos,
  ) {}

  async situacao(contaId: string): Promise<{ faltaAceite: boolean; jaAceitouAntes: boolean }> {
    const aceitas = await this.banco.select({ versao: aceite.versao }).from(aceite).where(eq(aceite.contaId, contaId));
    return {
      faltaAceite: !aceitas.some(({ versao }) => versao === this.versao.atual),
      jaAceitouAntes: aceitas.length > 0,
    };
  }

  /** Repetido ou simultâneo, continua um só aceite, com um só registro de auditoria. */
  async aceitar(contaId: string, versao: string, codigoDaRequisicao: string): Promise<void> {
    if (versao !== this.versao.atual) throw new Recusa('versao_desatualizada');
    await emTransacao(this.banco, 0, async (transacao) => {
      // Uma recusa em curso trava a conta: aqui se espera por ela, e a conta apagada é sessão que acabou.
      const [existe] = await transacao.select({ id: conta.id }).from(conta).where(eq(conta.id, contaId)).for('key share');
      if (!existe) throw new Recusa('sem_sessao');
      const novos = await transacao
        .insert(aceite)
        .values({ contaId, versao, aceitoEm: new Date() })
        .onConflictDoNothing({ target: [aceite.contaId, aceite.versao] })
        .returning({ id: aceite.id });
      if (novos.length === 0) return;
      await registrarAuditoria(transacao, { contaId, acao: 'aceite', resultado: 'sucesso', codigoDaRequisicao });
    });
  }

  /**
   * Quem nunca aceitou versão alguma tem a conta apagada, com as credenciais e as sessões; quem já aceitou perde só a
   * sessão atual (CA-25). O registro da recusa fica, só com o identificador da conta.
   */
  async recusar(contaId: string, sessaoId: string, codigoDaRequisicao: string): Promise<{ contaApagada: boolean }> {
    return this.banco.transaction(async (transacao) => {
      // A trava espera o aceite em curso e barra os seguintes: a leitura abaixo não perde nenhum.
      const [existe] = await transacao.select({ id: conta.id }).from(conta).where(eq(conta.id, contaId)).for('update');
      // Outra recusa, ao mesmo tempo, já apagou e registrou.
      if (!existe) return { contaApagada: true };
      const aceitas = await transacao.select({ id: aceite.id }).from(aceite).where(eq(aceite.contaId, contaId)).limit(1);
      const contaApagada = aceitas.length === 0;
      if (contaApagada) {
        await transacao.delete(conta).where(eq(conta.id, contaId));
      } else {
        const encerradas = await transacao.delete(sessao).where(eq(sessao.id, sessaoId)).returning({ id: sessao.id });
        if (encerradas.length === 0) return { contaApagada };
      }
      await registrarAuditoria(transacao, { contaId, acao: 'recusa', resultado: 'sucesso', codigoDaRequisicao });
      return { contaApagada };
    });
  }
}
