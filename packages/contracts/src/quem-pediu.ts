import { z } from 'zod';

const pedidoEm = z.iso.datetime();

/** Um pedido visto pelo anunciante: o primeiro nome atual, ou a indicação de conta excluída. Nada mais (CA-91). */
export const itemDePedidoSchema = z.union([
  z.object({ primeiroNome: z.string(), pedidoEm }),
  z.object({ contaExcluida: z.literal(true), pedidoEm }),
]);

export const paginaDePedidosSchema = z.object({
  itens: z.array(itemDePedidoSchema),
  /** Opaco. Ausente na última parte. */
  proximoCursor: z.string().optional(),
});

export type ItemDePedido = z.infer<typeof itemDePedidoSchema>;
export type PaginaDePedidos = z.infer<typeof paginaDePedidosSchema>;
