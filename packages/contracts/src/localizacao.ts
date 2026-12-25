import { z } from 'zod';

/** Um ponto. Ao publicar, chega já aproximado pelo navegador, e a API o aproxima de novo (ADR-0002). */
export const localizacaoSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  /** A margem de erro informada pelo aparelho. Não é gravada. */
  margemEmMetros: z.number(),
});

export type Localizacao = z.infer<typeof localizacaoSchema>;
export type Ponto = Pick<Localizacao, 'latitude' | 'longitude'>;

/** Encaixa o ponto em uma grade fixa de 0,01 grau, cerca de 1 km (ADR-0002). O navegador e a API usam a mesma. */
export function aproximar({ latitude, longitude }: Ponto): Ponto {
  const naGrade = (graus: number) => Math.round(graus * 100) / 100;
  return { latitude: naGrade(latitude), longitude: naGrade(longitude) };
}
