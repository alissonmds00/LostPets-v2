import { Inject, Injectable } from '@nestjs/common';
import { fotosPendentes } from '../anuncios/index.js';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { FilaDaVerificacao } from '../fila/fila.js';

/** Recria a tarefa que se perdeu ou esgotou as tentativas (ADR-0005). */
@Injectable()
export class Reconciliacao {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    private readonly fila: FilaDaVerificacao,
  ) {}

  /** A foto que já tem tarefa, esperando, em andamento ou entre tentativas, não ganha outra: a fila ignora a repetida. */
  async reconciliar(): Promise<void> {
    const fotos = await fotosPendentes(this.banco);
    if (fotos.length) await this.fila.criar(fotos);
  }
}
