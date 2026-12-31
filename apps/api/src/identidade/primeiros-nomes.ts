import { inArray } from 'drizzle-orm';
import type { Banco } from '../banco/banco.module.js';
import { conta } from './esquema.js';

/** O primeiro nome atual de cada conta que existe. Sobrenome não sai deste módulo (CA-91). */
export async function primeirosNomes(banco: Pick<Banco, 'select'>, ids: string[]): Promise<Map<string, string>> {
  if (ids.length === 0) return new Map();
  const linhas = await banco.select({ id: conta.id, nome: conta.nome }).from(conta).where(inArray(conta.id, ids));
  return new Map(linhas.map(({ id, nome }) => [id, nome.trim().split(/\s+/)[0]!]));
}
