import { z } from 'zod';

/** O contato de um anúncio, na resposta a quem o pediu (CA-85). Nenhuma resposta pública o traz. */
export const contatoLiberadoSchema = z.object({ nome: z.string(), whatsapp: z.string() });

export type ContatoLiberado = z.infer<typeof contatoLiberadoSchema>;
