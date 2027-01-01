import { z } from 'zod';
import { detalheDoAnuncioSchema } from './detalhe.js';

/** Um item da fila do administrador (CA-101). Contato, coordenada e conta não existem aqui, de propósito. */
export const itemDaFilaSchema = detalheDoAnuncioSchema
  .pick({
    id: true,
    tipo: true,
    titulo: true,
    descricao: true,
    nome: true,
    cor: true,
    pontoDeReferencia: true,
    bairro: true,
    cidade: true,
    uf: true,
  })
  .extend({
    /** Na ordem; a primeira é a principal. */
    fotos: z.array(
      z.object({ id: z.uuid(), url: z.url(), verificacao: z.enum(['pendente', 'aprovada', 'coberta', 'retida']) }),
    ),
    motivo: z.enum(['foto_retida', 'verificacao_atrasada']),
    /** Instante em UTC. */
    emAnaliseDesde: z.iso.datetime(),
  });

export const paginaDaFilaSchema = z.object({
  itens: z.array(itemDaFilaSchema),
  /** Opaco. Ausente na última parte. */
  proximoCursor: z.string().optional(),
});

export const quantidadeNaFilaSchema = z.object({ quantidade: z.int().min(0) });

export type ItemDaFila = z.infer<typeof itemDaFilaSchema>;
export type PaginaDaFila = z.infer<typeof paginaDaFilaSchema>;
export type QuantidadeNaFila = z.infer<typeof quantidadeNaFilaSchema>;
