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

/** Quantos pedidos teve cada anúncio da própria conta; os de outras ficam fora (CA-92). */
export const quantidadesSchema = z.object({ quantidades: z.record(z.string(), z.int().min(0)) });

export type Quantidades = z.infer<typeof quantidadesSchema>;
