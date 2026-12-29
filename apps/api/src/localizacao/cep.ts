import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { cep as tabela } from './esquema.js';

@Injectable()
export class Ceps {
  constructor(@Inject(BANCO) private readonly banco: Banco) {}

  /** @param cep só os dígitos */
  async buscar(cep: string) {
    const [encontrado] = await this.banco
      .select({ uf: tabela.uf, cidade: tabela.cidade, ponto: tabela.ponto })
      .from(tabela)
      .where(eq(tabela.cep, cep));
    return encontrado;
  }
}
