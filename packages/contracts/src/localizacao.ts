import { z } from 'zod';

/** Acima disto, o ponto não serve para dizer onde o pet está (CA-43). */
export const MARGEM_MAXIMA_EM_METROS = 2_000;

/**
 * Um ponto. Ao publicar, chega já aproximado pelo navegador, e a API o aproxima de novo (ADR-0002). Que ele
 * fica no Brasil, quem confere é a API.
 */
export const localizacaoSchema = z.discriminatedUnion('origem', [
  z.object({
    origem: z.literal('aparelho'),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    /** A margem de erro informada pelo aparelho. Não é gravada. */
    margemEmMetros: z.number().min(0).max(MARGEM_MAXIMA_EM_METROS),
  }),
]);

/** De onde veio o ponto gravado (CA-60). */
export const origemDoPontoSchema = z.enum(['aparelho', 'cep', 'cidade']);
export type OrigemDoPonto = z.infer<typeof origemDoPontoSchema>;

export type Localizacao = z.infer<typeof localizacaoSchema>;
export type Ponto = Pick<Localizacao, 'latitude' | 'longitude'>;

/** Encaixa o ponto em uma grade fixa de 0,01 grau, cerca de 1 km (ADR-0002). O navegador e a API usam a mesma. */
export function aproximar({ latitude, longitude }: Ponto): Ponto {
  const naGrade = (graus: number) => Math.round(graus * 100) / 100;
  return { latitude: naGrade(latitude), longitude: naGrade(longitude) };
}
