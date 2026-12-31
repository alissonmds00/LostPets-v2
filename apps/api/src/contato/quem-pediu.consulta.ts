import type { ItemDePedido, PaginaDePedidos } from '@lost-pets/contracts';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, desc, eq } from 'drizzle-orm';
import { anuncianteDoAnuncio } from '../anuncios/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { Recusa } from '../erros/recusa.js';
import { primeirosNomes } from '../identidade/index.js';
import { codificarCursor, depoisDaPosicao, pedidoEmExato, type Posicao } from './cursor.js';
import { pedidoDeContato } from './esquema.js';

@Injectable()
export class QuemPediuConsulta {
  constructor(@Inject(BANCO) private readonly banco: Banco) {}

  /** Só o anunciante, sem exceção para administrador, do mais recente para o mais antigo (CA-91). */
  async listar(anuncioId: string, contaId: string, limite: number, depoisDe?: Posicao): Promise<PaginaDePedidos> {
    const atual = await anuncianteDoAnuncio(this.banco, anuncioId);
    if (!atual) throw new NotFoundException();
    if (atual.contaId !== contaId) throw new Recusa('anuncio_de_outra_conta');

    const linhas = await this.banco
      .select({
        id: pedidoDeContato.id,
        contaId: pedidoDeContato.contaId,
        pedidoEm: pedidoDeContato.pedidoEm,
        pedidoEmExato,
      })
      .from(pedidoDeContato)
      .where(and(eq(pedidoDeContato.anuncioId, anuncioId), depoisDe && depoisDaPosicao(depoisDe)))
      .orderBy(desc(pedidoDeContato.pedidoEm), desc(pedidoDeContato.id))
      // Um a mais diz se há parte seguinte, sem outra consulta.
      .limit(limite + 1);
    const parte = linhas.slice(0, limite);
    const ultima = linhas.length > limite ? parte.at(-1) : undefined;

    const nomes = await primeirosNomes(
      this.banco,
      parte.flatMap((linha) => linha.contaId ?? []),
    );
    return {
      proximoCursor: ultima && codificarCursor({ pedidoEm: ultima.pedidoEmExato, id: ultima.id }),
      itens: parte.map((linha): ItemDePedido => {
        const pedidoEm = linha.pedidoEm.toISOString();
        const primeiroNome = linha.contaId && nomes.get(linha.contaId);
        return primeiroNome ? { primeiroNome, pedidoEm } : { contaExcluida: true, pedidoEm };
      }),
    };
  }
}
