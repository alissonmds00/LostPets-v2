import type { ItemDePedido, PaginaDePedidos } from '@lost-pets/contracts';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { desc, eq } from 'drizzle-orm';
import { donoDoAnuncio } from '../anuncios/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { Recusa } from '../erros/recusa.js';
import { primeirosNomes } from '../identidade/index.js';
import { pedidoDeContato } from './esquema.js';

@Injectable()
export class QuemPediuConsulta {
  constructor(@Inject(BANCO) private readonly banco: Banco) {}

  /** Só o anunciante, sem exceção para administrador, do mais recente para o mais antigo (CA-91). */
  async listar(anuncioId: string, contaId: string, limite: number): Promise<PaginaDePedidos> {
    const atual = await donoDoAnuncio(this.banco, anuncioId);
    if (!atual) throw new NotFoundException();
    if (atual.contaId !== contaId) throw new Recusa('anuncio_de_outra_conta');

    const linhas = await this.banco
      .select({ contaId: pedidoDeContato.contaId, pedidoEm: pedidoDeContato.pedidoEm })
      .from(pedidoDeContato)
      .where(eq(pedidoDeContato.anuncioId, anuncioId))
      .orderBy(desc(pedidoDeContato.pedidoEm), desc(pedidoDeContato.id))
      .limit(limite);

    const nomes = await primeirosNomes(
      this.banco,
      linhas.flatMap((linha) => linha.contaId ?? []),
    );
    return {
      itens: linhas.map((linha): ItemDePedido => {
        const pedidoEm = linha.pedidoEm.toISOString();
        const primeiroNome = linha.contaId && nomes.get(linha.contaId);
        return primeiroNome ? { primeiroNome, pedidoEm } : { contaExcluida: true, pedidoEm };
      }),
    };
  }
}
