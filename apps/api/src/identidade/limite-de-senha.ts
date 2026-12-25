import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, lte } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { CONFIG, type Config } from '../config.js';
import { conta, tentativaDeSenha } from './esquema.js';

const MINUTO = 60_000;

/** O limite de erros de senha de cada conta (CA-27), comum a toda operação que confere uma senha. */
@Injectable()
export class LimiteDeSenha {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  /**
   * Conta a tentativa como erro, em transação própria. Chame antes de conferir a senha, e só confira se devolver
   * `true`: assim, uma rajada em paralelo não confere mais senhas do que o limite. Com a senha certa, chame `zerar`.
   */
  async reservar(contaId: string): Promise<boolean> {
    return this.banco.transaction(async (transacao) => {
      // Uma reserva por vez na mesma conta, sem travar quem só a referencia. Uma recusa dos termos pode tê-la apagado.
      const [existe] = await transacao
        .select({ id: conta.id })
        .from(conta)
        .where(eq(conta.id, contaId))
        .for('no key update');
      if (!existe) return false;

      // Depois da trava: a espera por ela não envelhece o momento.
      const agora = new Date();
      const inicioDaJanela = new Date(agora.getTime() - this.config.SENHA_BLOQUEIO_EM_MINUTOS * MINUTO);
      const daConta = eq(tentativaDeSenha.contaId, contaId);
      const tentativas = await transacao
        .select({ momento: tentativaDeSenha.momento })
        .from(tentativaDeSenha)
        .where(daConta)
        .orderBy(desc(tentativaDeSenha.momento));
      // O bloqueio conta do último erro. Nada é gravado nem apagado enquanto dura: não se prolonga nem se encurta.
      const [ultima] = tentativas;
      const noLimite = tentativas.length >= this.config.SENHA_LIMITE_DE_ERROS;
      if (ultima && noLimite && ultima.momento > inicioDaJanela) return false;

      await transacao.delete(tentativaDeSenha).where(and(daConta, lte(tentativaDeSenha.momento, inicioDaJanela)));
      await transacao.insert(tentativaDeSenha).values({ contaId, momento: agora });
      return true;
    });
  }

  /** Esquece os erros e desfaz o bloqueio. */
  async zerar(contaId: string, banco: Pick<Banco, 'delete'> = this.banco): Promise<void> {
    await banco.delete(tentativaDeSenha).where(eq(tentativaDeSenha.contaId, contaId));
  }
}
