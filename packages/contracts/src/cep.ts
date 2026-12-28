import { z } from 'zod';
import { origemDoPontoSchema } from './localizacao.js';

/** 8 dígitos, com ou sem o hífen depois do quinto e espaços nas pontas. Sai só com os dígitos. */
export const cepSchema = z
  .string()
  .trim()
  .regex(/^\d{5}-?\d{3}$/)
  .transform((cep) => cep.replace('-', ''));

/** `undefined` quando não é um CEP. */
export const normalizarCep = (entrada: string): string | undefined => cepSchema.safeParse(entrada).data;

/** O que se manda em `POST /localizacao/cep`: no corpo, para o CEP não cair em log. */
export const consultaDeCepSchema = z.object({ cep: cepSchema });

/** Sem coordenada (ADR-0002). */
export const cepConsultadoSchema = z.object({
  uf: z.string(),
  cidade: z.string(),
  /** A que o anúncio terá: `cep`, o ponto dele; `cidade`, o centro da cidade. */
  origem: origemDoPontoSchema.exclude(['aparelho']),
  rua: z.string().optional(),
  bairro: z.string().optional(),
});

export type CepConsultado = z.infer<typeof cepConsultadoSchema>;
