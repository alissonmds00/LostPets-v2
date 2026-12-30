import { z } from 'zod';
import { detalheDoAnuncioSchema } from './detalhe.js';
import { encerramentoSchema } from './encerramento.js';
import { origemDoPontoSchema } from './localizacao.js';

/**
 * O anúncio como o anunciante o vê, para reconhecê-lo e editá-lo. Traz o contato, então nunca é público; a coordenada
 * não existe aqui. Sem as regras do envio: um anúncio antigo não deixa de ser lido por elas.
 */
export const proprioAnuncioSchema = detalheDoAnuncioSchema.omit({ fotos: true, distancia: true }).extend({
  contato: z.object({ nome: z.string(), whatsapp: z.string() }),
  /** Na ordem do anúncio. O identificador diz, na edição, qual foto fica. */
  fotos: z.array(z.object({ id: z.uuid(), url: z.url() })),
  estado: z.enum(['em_analise', 'ativo', 'encerrado', 'expirado', 'suspenso']),
  /** Só Ativo ou Em análise (CA-48). */
  podeEditar: z.boolean(),
  origemDoPonto: origemDoPontoSchema,
  /** Os dois só no Encerrado (CA-82). */
  ...encerramentoSchema.partial().shape,
});

export type ProprioAnuncio = z.infer<typeof proprioAnuncioSchema>;
