import type { ContatoLiberado } from '@lost-pets/contracts';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { anuncioParaOContato } from '../anuncios/index.js';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { emTransacao } from '../banco/transacao.js';
import { Recusa } from '../erros/recusa.js';
import { pedidoDeContato } from './esquema.js';

@Injectable()
export class PedidosDeContato {
  constructor(@Inject(BANCO) private readonly banco: Banco) {}

  /** Grava o pedido e audita, tudo ou nada, e devolve o contato atual. Com pedido já feito, só o devolve. */
  pedir(anuncioId: string, contaId: string, codigoDaRequisicao: string): Promise<ContatoLiberado> {
    return emTransacao(this.banco, 0, async (transacao, conferirPrazo) => {
      const atual = await anuncioParaOContato(transacao, anuncioId);
      // Antes do estado: o anunciante recebe esta recusa em qualquer um (CA-86).
      if (atual?.contaId === contaId) throw new Recusa('anuncio_proprio');
      if (atual?.estado !== 'ativo') throw new NotFoundException();

      conferirPrazo();
      const [novo] = await transacao
        .insert(pedidoDeContato)
        .values({ anuncioId, contaId, pedidoEm: new Date() })
        .onConflictDoNothing()
        .returning({ id: pedidoDeContato.id });
      if (novo) {
        conferirPrazo();
        await registrarAuditoria(transacao, {
          contaId,
          anuncioId,
          acao: 'contato_pedido',
          resultado: 'sucesso',
          codigoDaRequisicao,
        });
      }
      return { nome: atual.nome, whatsapp: atual.whatsapp };
    });
  }
}
