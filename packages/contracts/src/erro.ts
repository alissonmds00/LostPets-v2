import { z } from 'zod';

/** Estáveis: quem chama decide pelo código, nunca pela mensagem. */
export const codigoDeErroSchema = z.enum([
  'requisicao_invalida',
  'nao_encontrado',
  'indisponivel',
  'erro_interno',
  'sem_sessao',
  'falta_aceite',
  'senha_nao_aceita',
  'senha_fora_do_tamanho',
  'confirmar_identidade',
  'versao_desatualizada',
  'origem_recusada',
  'limite_atingido',
  'foto_recusada',
  'envio_grande_demais',
  'anuncio_de_outra_conta',
  'anuncio_nao_editavel',
]);

/** Formato de todo erro da API. Não leva detalhe interno. */
export const erroDaApiSchema = z.object({
  codigo: codigoDeErroSchema,
  /** Em pt-BR. */
  mensagem: z.string(),
  /** O mesmo que aparece no log da requisição. */
  codigoDaRequisicao: z.string(),
});

export type CodigoDeErro = z.infer<typeof codigoDeErroSchema>;
export type ErroDaApi = z.infer<typeof erroDaApiSchema>;
