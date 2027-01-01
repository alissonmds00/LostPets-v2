import { z } from 'zod';
import { limiteDeContatosSchema } from './contato.js';
import { motivoDaFotoSchema } from './fotos.js';
import { limiteDeAnunciosSchema } from './permissao.js';

/** Estáveis: quem chama decide pelo código, nunca pela mensagem. */
export const codigoDeErroSchema = z.enum([
  'requisicao_invalida',
  'nao_encontrado',
  'indisponivel',
  /** O resultado é desconhecido: o que foi pedido pode ter sido gravado. */
  'sem_confirmacao',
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
  /** Com outro desfecho: o gravado não muda. */
  'anuncio_ja_encerrado',
  'cep_nao_encontrado',
  'cep_fora_da_tabela',
  'limite_de_consultas',
  'ponto_fora_do_brasil',
  /** O anunciante não pede o contato do próprio anúncio. */
  'anuncio_proprio',
  /** A conta já pediu todos os contatos que podia no período. */
  'limite_de_contatos',
  /** Saiu de Em análise, ou as fotos da decisão não são exatamente as atuais. */
  'anuncio_mudou',
]);

/** Formato de todo erro da API. Não leva detalhe interno. */
export const erroDaApiSchema = z.object({
  codigo: codigoDeErroSchema,
  /** Em pt-BR. */
  mensagem: z.string(),
  /** O mesmo que aparece no log da requisição. */
  codigoDaRequisicao: z.string(),
  /** Só na recusa por validação: os campos errados, com ponto nos aninhados (`contato.nome`), sem os valores. */
  campos: z.array(z.string()).optional(),
  /** Só em `foto_recusada`: a primeira que não serve, contada a partir de 1 na ordem do envio. */
  foto: z.object({ numero: z.int().min(1), motivo: motivoDaFotoSchema }).optional(),
  /** Em `limite_atingido` e `limite_de_contatos`: o instante em que a conta poderá tentar de novo. */
  proximaVaga: z.iso.datetime().optional(),
  /** Só em `limite_atingido`: o limite em vigor. */
  limite: limiteDeAnunciosSchema.optional(),
  /** Só em `limite_de_contatos`: as quantidades em vigor. */
  limiteDeContatos: limiteDeContatosSchema.optional(),
  /** Só em `limite_de_consultas`: o instante em que a conta poderá consultar um CEP de novo. */
  proximaConsulta: z.iso.datetime().optional(),
});

export type CodigoDeErro = z.infer<typeof codigoDeErroSchema>;
export type ErroDaApi = z.infer<typeof erroDaApiSchema>;
