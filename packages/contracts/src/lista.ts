import { z } from 'zod';
import { especieSchema, tipoSchema } from './vocabulario.js';

/** O que a lista mostra. Contato e coordenada não existem aqui, de propósito (CA-09). */
export const itemDaListaSchema = z.object({
  id: z.uuid(),
  tipo: tipoSchema,
  titulo: z.string(),
  especie: especieSchema,
  /** URL absoluta da foto de menor ordem. */
  fotoPrincipal: z.url(),
  bairro: z.string(),
  cidade: z.string(),
  uf: z.string(),
  /** Só o dia, `AAAA-MM-DD`. Ausente em Doação. */
  dataDoOcorrido: z.iso.date().optional(),
  /** Instante em UTC. */
  publicadoEm: z.iso.datetime(),
});

export const paginaDeAnunciosSchema = z.object({
  itens: z.array(itemDaListaSchema),
  /** Opaco. Ausente na última parte. */
  proximoCursor: z.string().optional(),
});

export type ItemDaLista = z.infer<typeof itemDaListaSchema>;
export type PaginaDeAnuncios = z.infer<typeof paginaDeAnunciosSchema>;
