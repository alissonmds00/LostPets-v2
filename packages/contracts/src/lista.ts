import { z } from 'zod';
import { pontoSchema, raioSchema } from './localizacao.js';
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

/** O que se pode pedir em `GET /anuncios`. Parâmetro desconhecido é ignorado. */
export const parametrosDaListaSchema = z.object({
  /** Sem ele, vêm os três tipos. */
  tipo: tipoSchema.optional(),
  /** O ponto de partida. Sem raio, não filtra. */
  latitude: z.coerce.number().pipe(pontoSchema.shape.latitude).optional(),
  longitude: z.coerce.number().pipe(pontoSchema.shape.longitude).optional(),
  raio: z.coerce.number().pipe(raioSchema).optional(),
  /** O `proximoCursor` da parte anterior, sem alteração. */
  cursor: z.string().optional(),
  limite: z.coerce.number().int().min(1).max(50).default(20),
});

export const paginaDeAnunciosSchema = z.object({
  itens: z.array(itemDaListaSchema),
  /** Opaco. Ausente na última parte. */
  proximoCursor: z.string().optional(),
});

export type ItemDaLista = z.infer<typeof itemDaListaSchema>;
export type PaginaDeAnuncios = z.infer<typeof paginaDeAnunciosSchema>;
