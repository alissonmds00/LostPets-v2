import { pedidoDeLiberacaoSchema } from '@lost-pets/contracts';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { gravarLiberacao, travarParaDecidir } from '../anuncios/index.js';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { emTransacao } from '../banco/transacao.js';
import { CamposRecusados, Recusa } from '../erros/recusa.js';

@Injectable()
export class Decisoes {
  constructor(@Inject(BANCO) private readonly banco: Banco) {}

  /**
   * Deixa o anúncio Ativo, com a cobertura escolhida, e audita, tudo ou nada (CA-102, CA-108). `contaId` é a do
   * administrador. `corpo` vem sem conferir, porque o anúncio que não existe é recusado antes dele.
   */
  async liberar(anuncioId: string, contaId: string, corpo: unknown, codigoDaRequisicao: string): Promise<void> {
    await emTransacao(this.banco, 0, async (transacao, conferirPrazo) => {
      const atual = await travarParaDecidir(transacao, anuncioId, conferirPrazo);
      if (!atual) throw new NotFoundException();
      const { data } = pedidoDeLiberacaoSchema.safeParse(corpo);
      if (!data) throw new CamposRecusados(['fotos']);
      // O esquema já recusa a repetida: com a mesma quantidade e todas daqui, são exatamente as atuais.
      const saoAsAtuais = data.fotos.length === atual.fotos.length && data.fotos.every(({ id }) => atual.fotos.includes(id));
      if (!atual.emAnalise || !saoAsAtuais) throw new Recusa('anuncio_mudou');

      conferirPrazo();
      const cobertas = data.fotos.filter(({ coberta }) => coberta).map(({ id }) => id);
      await gravarLiberacao(transacao, anuncioId, cobertas, conferirPrazo);

      conferirPrazo();
      await registrarAuditoria(transacao, {
        contaId,
        anuncioId,
        acao: 'anuncio_liberado',
        resultado: 'sucesso',
        codigoDaRequisicao,
      });
    });
  }
}
