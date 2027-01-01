import { pedidoDeLiberacaoSchema, pedidoDeSuspensaoSchema } from '@lost-pets/contracts';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { gravarLiberacao, gravarSuspensao, travarParaDecidir } from '../anuncios/index.js';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { emTransacao, type Transacao } from '../banco/transacao.js';
import { CamposRecusados, Recusa } from '../erros/recusa.js';

interface Pedido {
  /** As fotos que estavam na tela do administrador. */
  fotos: string[];
  gravar: (transacao: Transacao, conferirPrazo: () => void) => Promise<void>;
}

/** Nas duas decisões, `contaId` é a do administrador, e `corpo` vem sem conferir: o anúncio que não existe é recusado antes. */
@Injectable()
export class Decisoes {
  constructor(@Inject(BANCO) private readonly banco: Banco) {}

  /** Deixa o anúncio Ativo, com a cobertura escolhida (CA-102). */
  liberar(anuncioId: string, contaId: string, corpo: unknown, codigoDaRequisicao: string): Promise<void> {
    const { data } = pedidoDeLiberacaoSchema.safeParse(corpo);
    const pedido = data && {
      fotos: data.fotos.map(({ id }) => id),
      gravar: (transacao: Transacao, conferirPrazo: () => void) => {
        const cobertas = data.fotos.filter(({ coberta }) => coberta).map(({ id }) => id);
        return gravarLiberacao(transacao, anuncioId, cobertas, conferirPrazo);
      },
    };
    return this.decidir('anuncio_liberado', { anuncioId, contaId, codigoDaRequisicao }, pedido);
  }

  /** Deixa o anúncio Suspenso, sem volta (CA-103). */
  suspender(anuncioId: string, contaId: string, corpo: unknown, codigoDaRequisicao: string): Promise<void> {
    const { data } = pedidoDeSuspensaoSchema.safeParse(corpo);
    const pedido = data && {
      fotos: data.fotos,
      gravar: (transacao: Transacao) => gravarSuspensao(transacao, anuncioId),
    };
    return this.decidir('anuncio_suspenso', { anuncioId, contaId, codigoDaRequisicao }, pedido);
  }

  /** Confere, grava e audita, tudo ou nada (CA-108). `pedido` é `undefined` se a entrada é inválida. */
  private async decidir(
    acao: 'anuncio_liberado' | 'anuncio_suspenso',
    { anuncioId, contaId, codigoDaRequisicao }: { anuncioId: string; contaId: string; codigoDaRequisicao: string },
    pedido: Pedido | undefined,
  ): Promise<void> {
    await emTransacao(this.banco, 0, async (transacao, conferirPrazo) => {
      const atual = await travarParaDecidir(transacao, anuncioId, conferirPrazo);
      if (!atual) throw new NotFoundException();
      if (!pedido) throw new CamposRecusados(['fotos']);
      // O esquema já recusa a repetida: com a mesma quantidade e todas daqui, são exatamente as atuais.
      const saoAsAtuais = pedido.fotos.length === atual.fotos.length && pedido.fotos.every((id) => atual.fotos.includes(id));
      if (!atual.emAnalise || !saoAsAtuais) throw new Recusa('anuncio_mudou');

      conferirPrazo();
      await pedido.gravar(transacao, conferirPrazo);

      conferirPrazo();
      await registrarAuditoria(transacao, { contaId, anuncioId, acao, resultado: 'sucesso', codigoDaRequisicao });
    });
  }
}
