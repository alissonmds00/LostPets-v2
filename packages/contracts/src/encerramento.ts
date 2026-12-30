import { z } from 'zod';
import type { Tipo } from './vocabulario.js';

export const desfechoSchema = z.enum(['reencontrado', 'adotado', 'outro']);

export type Desfecho = z.infer<typeof desfechoSchema>;

/** Os que cada tipo aceita, na ordem em que a tela os mostra. */
export const DESFECHOS_DO_TIPO: Record<Tipo, readonly Desfecho[]> = {
  perdido: ['reencontrado', 'outro'],
  encontrado: ['reencontrado', 'adotado', 'outro'],
  doacao: ['adotado', 'outro'],
};

export const pedidoDeEncerramentoSchema = z.object({ desfecho: desfechoSchema });

export type PedidoDeEncerramento = z.infer<typeof pedidoDeEncerramentoSchema>;

export const encerramentoSchema = z.object({ desfecho: desfechoSchema, encerradoEm: z.iso.datetime() });

export type Encerramento = z.infer<typeof encerramentoSchema>;
