import { z } from 'zod';
import { ufSchema } from './cidades.js';
import { idDoAnuncioSchema } from './detalhe.js';
import { localizacaoSchema } from './localizacao.js';
import { especieSchema, porteSchema, sexoSchema, tipoSchema } from './vocabulario.js';
import { whatsappSchema } from './whatsapp.js';

/** As partes do envio, em `multipart/form-data`: uma com o JSON dos dados e uma por foto, na ordem do anúncio. */
export const PARTE_DOS_DADOS = 'dados';
export const PARTE_DAS_FOTOS = 'fotos';

/** O que se publica. Campo não declarado, como estado ou conta, é descartado (CA-37). */
export const dadosDaPublicacaoSchema = z.object({
  tipo: tipoSchema,
  especie: especieSchema,
  titulo: z.string(),
  descricao: z.string(),
  // Opcionais: o que não foi informado fica ausente.
  nome: z.string().optional(),
  sexo: sexoSchema.optional(),
  porte: porteSchema.optional(),
  cor: z.string().optional(),
  pontoDeReferencia: z.string().optional(),
  bairro: z.string(),
  cidade: z.string(),
  uf: ufSchema,
  /** Só o dia, `AAAA-MM-DD`. Ausente em Doação. */
  dataDoOcorrido: z.iso.date().optional(),
  localizacao: localizacaoSchema,
  /** Nunca volta em resposta pública (CA-46). */
  contato: z.object({ nome: z.string(), whatsapp: whatsappSchema }),
});

/** A resposta: nada além do identificador. */
export const anuncioPublicadoSchema = z.object({ id: idDoAnuncioSchema });

export type DadosDaPublicacao = z.infer<typeof dadosDaPublicacaoSchema>;
export type AnuncioPublicado = z.infer<typeof anuncioPublicadoSchema>;
