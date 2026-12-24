import { VERSAO_ATUAL_DOS_TERMOS } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { Recusa } from '../erros/recusa.js';
import { aceite } from './esquema.js';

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
    await this.banco.transaction(async (transacao) => {
      const novos = await transacao
        .insert(aceite)
        .values({ contaId, versao, aceitoEm: new Date() })
        .onConflictDoNothing({ target: [aceite.contaId, aceite.versao] })
        .returning({ id: aceite.id });
      if (novos.length === 0) return;
      await registrarAuditoria(transacao, { contaId, acao: 'aceite', resultado: 'sucesso', codigoDaRequisicao });
    });
  }
}
