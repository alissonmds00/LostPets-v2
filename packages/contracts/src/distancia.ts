import { z } from 'zod';

/** O que se mostra da distância até o anúncio. Metros e coordenada não existem aqui, de propósito (CA-71). */
export const distanciaSchema = z.discriminatedUnion('forma', [
  z.object({ forma: z.literal('abaixo_de_2_km') }),
  /** O inteiro mais próximo. */
  z.object({ forma: z.literal('quilometros'), quilometros: z.int().min(2) }),
  /** O ponto do anúncio é só o centro da cidade, e uma distância enganaria. */
  z.object({ forma: z.literal('centro_da_cidade') }),
]);
export type Distancia = z.infer<typeof distanciaSchema>;
