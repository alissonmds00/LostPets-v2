import { z } from 'zod';
import { cepSchema, origemDoPontoSchema, pontoDePartidaSchema } from './localizacao.js';

/** `undefined` quando não é um CEP. */
export const normalizarCep = (entrada: string): string | undefined => cepSchema.safeParse(entrada).data;

/** O que se manda em `POST /localizacao/cep` e em `POST /localizacao/cep-de-busca`: no corpo, para o CEP não cair em log. */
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

/** O que `POST /localizacao/cidade` devolve: a cidade do CEP mais próximo do ponto (CA-61). */
export const cidadeSugeridaSchema = cepConsultadoSchema.pick({ uf: true, cidade: true });

export type CidadeSugerida = z.infer<typeof cidadeSugeridaSchema>;

/** O que `POST /localizacao/cep-de-busca` devolve: o ponto de partida de quem não tem conta (CA-69). */
export const cepDeBuscaSchema = pontoDePartidaSchema.required();

export type CepDeBusca = z.infer<typeof cepDeBuscaSchema>;
