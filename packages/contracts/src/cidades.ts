import { z } from 'zod';

export const ufSchema = z.enum([
  'AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA',
  'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO',
]);

/** O que se pede em `GET /cidades`. */
export const parametrosDasCidadesSchema = z.object({ uf: ufSchema });

export type Uf = z.infer<typeof ufSchema>;
