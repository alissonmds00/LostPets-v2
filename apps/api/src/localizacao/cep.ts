import type { Ponto } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { centroDaCidade, cep as tabela } from './esquema.js';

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

  /** shortcut: a distância é em graus, que no sul distorce até 20%; se errar a cidade em divisas, reordenar por metros. */
  async maisProximo({ latitude, longitude }: Ponto) {
    const [encontrado] = await this.banco
      .select({ uf: tabela.uf, cidade: tabela.cidade })
      .from(tabela)
      // Este operador é o que usa o índice GiST.
      .orderBy(sql`${tabela.ponto} <-> ST_SetSRID(ST_MakePoint(${longitude}::float8, ${latitude}::float8), 4326)`)
      .limit(1);
    // A carga roda antes de a API subir: a tabela nunca está vazia.
    return encontrado!;
  }

  /** `undefined` para a cidade mais nova que os dados, como Boa Esperança do Norte (MT). */
  async centro(uf: string, cidade: string) {
    const [encontrado] = await this.banco
      .select({ ponto: centroDaCidade.ponto })
      .from(centroDaCidade)
      .where(and(eq(centroDaCidade.uf, uf), eq(centroDaCidade.cidade, cidade)));
    return encontrado?.ponto;
  }
}
