import type { ContatoLiberado } from '@lost-pets/contracts';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
import { anuncioParaOContato } from '../anuncios/index.js';
import { registrarAuditoria } from '../auditoria/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { emTransacao } from '../banco/transacao.js';
import { CONFIG, type Config } from '../config.js';
import { LimiteDeContatosAtingido, Recusa } from '../erros/recusa.js';
import { pedidoDeContato } from './esquema.js';
import { proximaVagaDeContato } from './limite.js';

@Injectable()
export class PedidosDeContato {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  /** O anunciante, fora do ar e inexistente são recusados como ao pedir. */
  async jaPediu(anuncioId: string, contaId: string): Promise<boolean> {
    const atual = await anuncioParaOContato(this.banco, anuncioId);
    if (atual?.contaId === contaId) throw new Recusa('anuncio_proprio');
    if (atual?.estado !== 'ativo') throw new NotFoundException();
    return (await this.doAnuncio(this.banco, anuncioId, contaId)) !== undefined;
  }

  private async doAnuncio(banco: Pick<Banco, 'select'>, anuncioId: string, contaId: string) {
    const [feito] = await banco
      .select({ id: pedidoDeContato.id })
      .from(pedidoDeContato)
      .where(and(eq(pedidoDeContato.contaId, contaId), eq(pedidoDeContato.anuncioId, anuncioId)));
    return feito;
  }

  /**
   * Grava o pedido e audita, tudo ou nada, e devolve o contato atual. Com pedido já feito, só o devolve: não passa pelo
   * limite nem gera registro (CA-88). No limite, audita a recusa e responde 429 (CA-90).
   */
  async pedir(anuncioId: string, contaId: string, codigoDaRequisicao: string): Promise<ContatoLiberado> {
    const limite = { em24Horas: this.config.CONTATO_LIMITE_EM_24_HORAS, em30Dias: this.config.CONTATO_LIMITE_EM_30_DIAS };
    const registro = { contaId, anuncioId, acao: 'contato_pedido', codigoDaRequisicao } as const;

    const resposta = await emTransacao(this.banco, 0, async (transacao, conferirPrazo) => {
      // Um pedido por vez em cada conta, para simultâneos não passarem do limite (CA-87). Antes da trava do anúncio.
      await transacao.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${`contato.pedir:${contaId}`}, 0))`);
      conferirPrazo();
      const atual = await anuncioParaOContato(transacao, anuncioId);
      // Antes do estado: o anunciante recebe esta recusa em qualquer um (CA-86).
      if (atual?.contaId === contaId) throw new Recusa('anuncio_proprio');
      if (atual?.estado !== 'ativo') throw new NotFoundException();
      const contato = { nome: atual.nome, whatsapp: atual.whatsapp };

      conferirPrazo();
      if (await this.doAnuncio(transacao, anuncioId, contaId)) return { contato };

      conferirPrazo();
      const proximaVaga = await proximaVagaDeContato(transacao, contaId, limite);
      conferirPrazo();
      if (proximaVaga) {
        // A recusa só sai depois do `commit`: lançada aqui, desfaria o registro.
        await registrarAuditoria(transacao, { ...registro, resultado: 'falha' });
        return { proximaVaga };
      }
      await transacao.insert(pedidoDeContato).values({ anuncioId, contaId, pedidoEm: new Date() });
      conferirPrazo();
      await registrarAuditoria(transacao, { ...registro, resultado: 'sucesso' });
      return { contato };
    });

    if (resposta.proximaVaga) throw new LimiteDeContatosAtingido(resposta.proximaVaga, limite);
    return resposta.contato!;
  }
}
