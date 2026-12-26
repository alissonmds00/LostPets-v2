import type { LimiteDeAnuncios as Limite } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, gt } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { CONFIG, type Config } from '../config.js';
import { anuncio } from './esquema.js';

const DIA_MS = 24 * 60 * 60 * 1000;

/** O limite de anúncios de cada conta, em qualquer estado e sem exceção para administrador (CA-40). */
@Injectable()
export class LimiteDeAnuncios {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  get emVigor(): Limite {
    return { anuncios: this.config.ANUNCIOS_LIMITE, dias: this.config.ANUNCIOS_PERIODO_EM_DIAS };
  }

  /** `undefined` enquanto houver vaga; no limite, quando abre a próxima. */
  async proximaVaga(contaId: string, banco: Pick<Banco, 'select'> = this.banco): Promise<Date | undefined> {
    const periodo = this.config.ANUNCIOS_PERIODO_EM_DIAS * DIA_MS;
    // Do mais novo para o mais antigo, o que completa o limite é o que precisa sair da janela. Não é sempre o mais
    // antigo dela: com o limite reduzido no `.env`, a conta pode ter mais anúncios do que ele.
    const [queOcupa] = await banco
      .select({ publicadoEm: anuncio.publicadoEm })
      .from(anuncio)
      .where(and(eq(anuncio.contaId, contaId), gt(anuncio.publicadoEm, new Date(Date.now() - periodo))))
      .orderBy(desc(anuncio.publicadoEm))
      .offset(this.config.ANUNCIOS_LIMITE - 1)
      .limit(1);
    return queOcupa && new Date(queOcupa.publicadoEm.getTime() + periodo);
  }
}
