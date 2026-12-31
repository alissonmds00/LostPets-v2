import { DESFECHOS_DO_TIPO, type Desfecho } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { emTransacao } from '../banco/transacao.js';
import { CamposRecusados, Recusa } from '../erros/recusa.js';
import { conferirDono, conferirEditavel } from './editavel.js';
import { anuncio } from './esquema.js';

@Injectable()
export class Encerramentos {
  constructor(@Inject(BANCO) private readonly banco: Banco) {}

  /**
   * Encerra e audita, tudo ou nada, e devolve a data (CA-79). Repetido com o mesmo desfecho, devolve a data gravada, sem
   * outro registro (CA-82). A linha travada põe em fila os encerramentos e a edição simultâneos. O registro não leva o
   * desfecho (CA-83).
   */
  encerrar(anuncioId: string, contaId: string, desfecho: Desfecho, codigoDaRequisicao: string): Promise<Date> {
    return emTransacao(this.banco, 0, async (transacao, conferirPrazo) => {
      const [atual] = await transacao
        .select({
          contaId: anuncio.contaId,
          estado: anuncio.estado,
          tipo: anuncio.tipo,
          desfecho: anuncio.desfecho,
          encerradoEm: anuncio.encerradoEm,
        })
        .from(anuncio)
        .where(eq(anuncio.id, anuncioId))
        .for('update');
      // O que foi enviado se confere antes do estado (CA-80).
      conferirDono(atual, contaId);
      if (!DESFECHOS_DO_TIPO[atual.tipo].includes(desfecho)) throw new CamposRecusados(['desfecho']);
      // O banco só aceita a data em Encerrado.
      if (atual.encerradoEm) {
        if (atual.desfecho !== desfecho) throw new Recusa('anuncio_ja_encerrado');
        return atual.encerradoEm;
      }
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
