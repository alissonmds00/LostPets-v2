import type { Desfecho } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { conferirEditavel } from './editavel.js';
import { anuncio } from './esquema.js';
import { emTransacao } from './transacao.js';

@Injectable()
export class Encerramentos {
  constructor(@Inject(BANCO) private readonly banco: Banco) {}

  /**
   * Encerra e audita, tudo ou nada, e devolve a data (CA-79). A linha travada põe em fila o encerramento e a edição
   * simultâneos. O registro não leva o desfecho (CA-83).
   */
  encerrar(anuncioId: string, contaId: string, desfecho: Desfecho, codigoDaRequisicao: string): Promise<Date> {
    return emTransacao(this.banco, 0, async (transacao, conferirPrazo) => {
      const [atual] = await transacao
        .select({ contaId: anuncio.contaId, estado: anuncio.estado })
        .from(anuncio)
        .where(eq(anuncio.id, anuncioId))
        .for('update');
      conferirEditavel(atual, contaId);

      conferirPrazo();
      const encerradoEm = new Date();
      await transacao
        .update(anuncio)
        .set({ estado: 'encerrado', desfecho, encerradoEm })
        .where(eq(anuncio.id, anuncioId));

      conferirPrazo();
      await registrarAuditoria(transacao, {
        contaId,
        anuncioId,
        acao: 'anuncio_encerrado',
        resultado: 'sucesso',
        codigoDaRequisicao,
      });
      return encerradoEm;
    });
  }
}
