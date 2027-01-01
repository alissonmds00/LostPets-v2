import { z } from 'zod';
import { distanciaSchema } from './distancia.js';
import { especieSchema, porteSchema, sexoSchema, tipoSchema } from './vocabulario.js';

/** Fora deste formato o anúncio não existe: a resposta é o mesmo 404 (CA-08). */
export const idDoAnuncioSchema = z.uuid();

/** Os dados públicos de um anúncio (CA-07). Contato e coordenada não existem aqui, de propósito (CA-09). */
export const detalheDoAnuncioSchema = z.object({
  id: idDoAnuncioSchema,
  tipo: tipoSchema,
  titulo: z.string(),
  descricao: z.string(),
  especie: especieSchema,
  /** Na ordem; a primeira é a principal. `url` é absoluta; `coberta` é a foto com violência (CA-97). */
  fotos: z.array(z.object({ url: z.url(), coberta: z.boolean() })).min(1),
  bairro: z.string(),
  cidade: z.string(),
  uf: z.string(),
  // Opcionais: o que não foi informado fica ausente, nunca `null`.
  nome: z.string().optional(),
  sexo: sexoSchema.optional(),
  porte: porteSchema.optional(),
  cor: z.string().optional(),
  pontoDeReferencia: z.string().optional(),
  /** Só o dia, `AAAA-MM-DD`. Ausente em Doação. */
  dataDoOcorrido: z.iso.date().optional(),
  /** Instante em UTC. */
  publicadoEm: z.iso.datetime(),
  /** Só com ponto de partida. */
  distancia: distanciaSchema.optional(),
});

export type DetalheDoAnuncio = z.infer<typeof detalheDoAnuncioSchema>;
