import { z } from 'zod';

/** O contato de um anúncio, na resposta a quem o pediu (CA-85). Nenhuma resposta pública o traz. */
export const contatoLiberadoSchema = z.object({ nome: z.string(), whatsapp: z.string() });

export type ContatoLiberado = z.infer<typeof contatoLiberadoSchema>;

/** Se a conta já pediu o contato de um anúncio. Nunca traz o contato. */
export const pedidoFeitoSchema = z.object({ jaPediu: z.boolean() });

export type PedidoFeito = z.infer<typeof pedidoFeitoSchema>;

/** Quantos contatos cada conta pede em 24 horas e em 30 dias (CA-87). */
export const limiteDeContatosSchema = z.object({ em24Horas: z.int().min(1), em30Dias: z.int().min(1) });

export type LimiteDeContatos = z.infer<typeof limiteDeContatosSchema>;
