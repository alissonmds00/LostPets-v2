import { Inject, Injectable } from '@nestjs/common';
import { count, inArray } from 'drizzle-orm';
import { anunciosDaConta } from '../anuncios/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { pedidoDeContato } from './esquema.js';

@Injectable()
export class ContagemConsulta {
  constructor(@Inject(BANCO) private readonly banco: Banco) {}

  /** Só os anúncios da conta, inclusive os com zero. O pedido de conta apagada conta (CA-92). */
  async contar(contaId: string, ids: string[]): Promise<Record<string, number>> {
    const meus = await anunciosDaConta(this.banco, contaId, ids);
    if (meus.length === 0) return {};
    const totais = await this.banco
      .select({ anuncioId: pedidoDeContato.anuncioId, total: count() })
      .from(pedidoDeContato)
      .where(inArray(pedidoDeContato.anuncioId, meus))
      .groupBy(pedidoDeContato.anuncioId);
    const porAnuncio = new Map(totais.map(({ anuncioId, total }) => [anuncioId, total]));
    return Object.fromEntries(meus.map((id) => [id, porAnuncio.get(id) ?? 0]));
  }
}
