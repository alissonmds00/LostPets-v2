import { z } from 'zod';

/** Se a conta pode publicar agora e, no limite, o instante em que poderá (CA-40). */
export const permissaoDePublicarSchema = z.discriminatedUnion('podePublicar', [
  z.object({ podePublicar: z.literal(true) }),
  z.object({ podePublicar: z.literal(false), proximaVaga: z.iso.datetime() }),
]);

export type PermissaoDePublicar = z.infer<typeof permissaoDePublicarSchema>;
