import { z } from 'zod';
import { encerramentoSchema } from './encerramento.js';
import { itemDaListaSchema } from './lista.js';
import { proprioAnuncioSchema } from './proprio-anuncio.js';

/** Um item de "Meus anúncios". Contato e coordenada não existem aqui, de propósito (CA-75). */
export const itemDosPropriosSchema = itemDaListaSchema
  .pick({
    id: true,
    tipo: true,
    titulo: true,
    especie: true,
    fotoPrincipal: true,
    cidade: true,
    uf: true,
    publicadoEm: true,
  })
  .extend({
    ...proprioAnuncioSchema.pick({ estado: true, podeEditar: true }).shape,
    podeEncerrar: z.boolean(),
    /** Os dois só no Encerrado (CA-76). */
    ...encerramentoSchema.partial().shape,
  });

export const paginaDosPropriosSchema = z.object({
  itens: z.array(itemDosPropriosSchema),
  /** Opaco. Ausente na última parte. */
  proximoCursor: z.string().optional(),
});

export type PaginaDosProprios = z.infer<typeof paginaDosPropriosSchema>;

export type ItemDosProprios = z.infer<typeof itemDosPropriosSchema>;
