import { z } from 'zod';

/** Acima disto, o ponto não serve para dizer onde o pet está (CA-43). */
export const MARGEM_MAXIMA_EM_METROS = 2_000;

/** 8 dígitos, com ou sem o hífen depois do quinto e espaços nas pontas. Sai só com os dígitos. */
export const cepSchema = z
  .string()
  .trim()
  .regex(/^\d{5}-?\d{3}$/)
  .transform((cep) => cep.replace('-', ''));

export const pontoSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});
export type Ponto = z.infer<typeof pontoSchema>;

/** De onde o visitante busca. A cidade e a UF só vêm com o CEP, que não entra (CA-70). */
export const pontoDePartidaSchema = pontoSchema.extend({ cidade: z.string().optional(), uf: z.string().optional() });
export type PontoDePartida = z.infer<typeof pontoDePartidaSchema>;

/** Até onde a busca vai a partir do ponto de partida, em quilômetros (CA-64). */
export const raioSchema = z.literal([2, 5, 10, 25, 50]);
export type Raio = z.infer<typeof raioSchema>;
export const RAIO_PADRAO: Raio = 10;

/**
 * De onde a API tira o ponto. O do aparelho chega já aproximado pelo navegador, e a API o aproxima de novo (ADR-0002).
 * Que ele fica no Brasil e que o CEP está na tabela, quem confere é a API.
 */
export const localizacaoSchema = z.discriminatedUnion('origem', [
  pontoSchema.extend({
    origem: z.literal('aparelho'),
    /** A margem de erro informada pelo aparelho. Não é gravada. */
    margemEmMetros: z.number().min(0).max(MARGEM_MAXIMA_EM_METROS),
  }),
  /** O CEP não é gravado (CA-59). */
  z.object({ origem: z.literal('cep'), cep: cepSchema }),
  /** O ponto é o centro da cidade escolhida (CA-56). */
  z.object({ origem: z.literal('cidade') }),
]);

/** De onde veio o ponto gravado (CA-60). */
export const origemDoPontoSchema = z.enum(['aparelho', 'cep', 'cidade']);
export type OrigemDoPonto = z.infer<typeof origemDoPontoSchema>;

export type Localizacao = z.infer<typeof localizacaoSchema>;

/** Encaixa o ponto em uma grade fixa de 0,01 grau, cerca de 1 km (ADR-0002). O navegador e a API usam a mesma. */
export function aproximar({ latitude, longitude }: Ponto): Ponto {
  const naGrade = (graus: number) => Math.round(graus * 100) / 100;
  return { latitude: naGrade(latitude), longitude: naGrade(longitude) };
}
