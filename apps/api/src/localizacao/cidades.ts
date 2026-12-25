import { ufSchema } from '@lost-pets/contracts';
import { MUNICIPIOS } from './municipios.js';

/** O nome precisa ser o da lista, com os mesmos acentos e maiúsculas. */
export function cidadeExiste(cidade: string, uf: string): boolean {
  const sigla = ufSchema.safeParse(uf);
  return sigla.success && MUNICIPIOS[sigla.data].includes(cidade);
}
