import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, lte, sql } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { CONFIG, type Config } from '../config.js';
import { consultaDeCep } from './esquema.js';

const MINUTO = 60_000;

/** O limite de consultas de CEP de cada conta (CA-58). */
@Injectable()
export class LimiteDeConsultas {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  /** Conta a consulta e devolve `undefined`; no limite, nada grava e devolve quando abre a próxima vaga. */
  async reservar(contaId: string): Promise<Date | undefined> {
    return this.banco.transaction(async (transacao) => {
      // Uma reserva por vez na mesma conta: consultas simultâneas não passam do limite.
      await transacao.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${`localizacao.cep:${contaId}`}, 0))`);
      // Depois da trava: a espera por ela não envelhece o momento.
      const agora = new Date();
      const periodo = this.config.CEP_PERIODO_EM_MINUTOS * MINUTO;
      const daConta = eq(consultaDeCep.contaId, contaId);
      await transacao.delete(consultaDeCep).where(and(daConta, lte(consultaDeCep.momento, new Date(agora.getTime() - periodo))));
      // Da mais nova para a mais antiga, a que completa o limite é a que precisa sair do período.
      const [queOcupa] = await transacao
        .select({ momento: consultaDeCep.momento })
        .from(consultaDeCep)
        .where(daConta)
        .orderBy(desc(consultaDeCep.momento))
        .offset(this.config.CEP_LIMITE - 1)
        .limit(1);
      if (queOcupa) return new Date(queOcupa.momento.getTime() + periodo);
      await transacao.insert(consultaDeCep).values({ contaId, momento: agora });
    });
  }
}
