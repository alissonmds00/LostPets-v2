import { z } from 'zod';

/** Quantos anúncios cada conta publica em quantos dias: os do `.env`, para a tela não os fixar (RNF-13). */
export const limiteDeAnunciosSchema = z.object({ anuncios: z.int().min(1), dias: z.int().min(1) });

export type LimiteDeAnuncios = z.infer<typeof limiteDeAnunciosSchema>;

/** Se a conta pode publicar agora e, no limite, o instante em que poderá (CA-40). */
export const permissaoDePublicarSchema = z.discriminatedUnion('podePublicar', [
  z.object({ podePublicar: z.literal(true) }),
  z.object({ podePublicar: z.literal(false), proximaVaga: z.iso.datetime(), limite: limiteDeAnunciosSchema }),
]);

export type PermissaoDePublicar = z.infer<typeof permissaoDePublicarSchema>;
