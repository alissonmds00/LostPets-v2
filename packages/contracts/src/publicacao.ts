import { z } from 'zod';
import { ufSchema } from './cidades.js';
import { idDoAnuncioSchema } from './detalhe.js';
import { MAXIMO_DE_FOTOS } from './fotos.js';
import { localizacaoSchema } from './localizacao.js';
import { especieSchema, porteSchema, sexoSchema, tipoSchema, type Tipo } from './vocabulario.js';
import { whatsappSchema } from './whatsapp.js';

/** As partes do envio, em `multipart/form-data`: uma com o JSON dos dados e uma por foto, na ordem do anúncio. */
export const PARTE_DOS_DADOS = 'dados';
export const PARTE_DAS_FOTOS = 'fotos';

/** Limites da spec, sem contar espaços nas pontas. `minimo` 0 é campo opcional. */
export const TAMANHOS_DO_ANUNCIO = {
  titulo: { minimo: 5, maximo: 80 },
  descricao: { minimo: 10, maximo: 1000 },
  bairro: { minimo: 1, maximo: 80 },
  pontoDeReferencia: { minimo: 0, maximo: 120 },
  nome: { minimo: 0, maximo: 60 },
  cor: { minimo: 0, maximo: 60 },
  nomeDoContato: { minimo: 2, maximo: 60 },
} as const;

/** Por caractere, e não por unidade UTF-16, como o `char_length` do banco. */
export const tamanhoDoTexto = (texto: string): number => [...texto.trim()].length;

/** O dia em Brasília, `AAAA-MM-DD`, qualquer que seja o fuso de quem pergunta. */
export function diaEmBrasilia(instante: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(instante);
}

/** O mesmo dia um ano antes; 29 de fevereiro vira 28. */
export function umAnoAntes(dia: string): string {
  const resto = dia.slice(4) === '-02-29' ? '-02-28' : dia.slice(4);
  return `${Number(dia.slice(0, 4)) - 1}${resto}`;
}

const texto = ({ minimo, maximo }: { minimo: number; maximo: number }) =>
  z
    .string()
    .trim()
    .refine((valor) => tamanhoDoTexto(valor) >= minimo && tamanhoDoTexto(valor) <= maximo);

/** Em branco é o mesmo que ausente. */
const opcional = (limites: { minimo: number; maximo: number }) =>
  texto(limites)
    .transform((valor) => valor || undefined)
    .optional();

/** O que se informa ao publicar e se pode mudar ao editar. */
const CAMPOS = {
  especie: especieSchema,
  titulo: texto(TAMANHOS_DO_ANUNCIO.titulo),
  descricao: texto(TAMANHOS_DO_ANUNCIO.descricao),
  // Opcionais: o que não foi informado fica ausente.
  nome: opcional(TAMANHOS_DO_ANUNCIO.nome),
  sexo: sexoSchema.optional(),
  porte: porteSchema.optional(),
  cor: opcional(TAMANHOS_DO_ANUNCIO.cor),
  pontoDeReferencia: opcional(TAMANHOS_DO_ANUNCIO.pontoDeReferencia),
  bairro: texto(TAMANHOS_DO_ANUNCIO.bairro),
  /** A cidade e a UF só faltam com origem `cep`: são as do CEP. */
  cidade: z.string().optional(),
  uf: ufSchema.optional(),
  /** Só o dia, `AAAA-MM-DD`. Ausente em Doação. */
  dataDoOcorrido: z.iso.date().optional(),
  /** Nunca volta em resposta pública (CA-46). */
  contato: z.object({ nome: texto(TAMANHOS_DO_ANUNCIO.nomeDoContato), whatsapp: whatsappSchema }),
};

/** Até um ano antes do dia da publicação e nunca depois dele, em Brasília. Doação não tem data. */
function dataAceita(tipo: Tipo, data: unknown, publicadoEm: Date): boolean {
  if (tipo === 'doacao') return data === undefined;
  const dia = diaEmBrasilia(publicadoEm);
  return typeof data === 'string' && data <= dia && data >= umAnoAntes(dia);
}

/**
 * O que se publica. Campo não declarado, como estado ou conta, é descartado (CA-37).
 * Que a cidade veio e é da UF, que o ponto fica no Brasil e que há foto, quem confere é a API.
 */
export const dadosDaPublicacaoSchema = z
  .object({
    /** Gerada pela tela, uma por formulário aberto: repetir o envio não publica de novo (CA-41). */
    chave: z.uuid(),
    tipo: tipoSchema,
    ...CAMPOS,
    localizacao: localizacaoSchema,
  })
  .superRefine(
    (dados, contexto) => {
      // Roda mesmo com outros campos errados, para a recusa citar todos: nada aqui já foi validado.
      const { tipo, dataDoOcorrido } = (dados ?? {}) as { tipo?: unknown; dataDoOcorrido?: unknown };
      const { data: tipoValido } = tipoSchema.safeParse(tipo);
      if (tipoValido && !dataAceita(tipoValido, dataDoOcorrido, new Date())) {
        contexto.addIssue({ code: 'custom', path: ['dataDoOcorrido'] });
      }
    },
    { when: () => true },
  );

/** Na lista de fotos da edição, o lugar de um arquivo novo. O primeiro é o da primeira parte `fotos`, e assim por diante. */
export const FOTO_NOVA = 'nova';

/**
 * O que se edita, sempre inteiro: um campo opcional ausente fica vazio. O tipo e a data de publicação não mudam (CA-47):
 * são os do anúncio, e servem para conferir a data do ocorrido. A chave do envio não existe aqui, porque repetir uma
 * edição dá no mesmo.
 */
export const dadosDaEdicaoSchema = (anuncio: { tipo: Tipo; publicadoEm: Date }) =>
  z
    .object({
      ...CAMPOS,
      /** Na ordem final: o identificador de cada foto que fica ou `FOTO_NOVA`. */
      fotos: z.array(z.union([z.uuid(), z.literal(FOTO_NOVA)])).min(1).max(MAXIMO_DE_FOTOS),
      /** Ausente, o anúncio fica com a que tem. */
      localizacao: localizacaoSchema.optional(),
    })
    .superRefine(
      (dados, contexto) => {
        const { dataDoOcorrido } = (dados ?? {}) as { dataDoOcorrido?: unknown };
        if (!dataAceita(anuncio.tipo, dataDoOcorrido, anuncio.publicadoEm)) {
          contexto.addIssue({ code: 'custom', path: ['dataDoOcorrido'] });
        }
      },
      { when: () => true },
    );

/** A resposta de publicar e de editar. */
export const anuncioPublicadoSchema = z.object({
  id: idDoAnuncioSchema,
  /** Só ao publicar: a chave já tinha publicado este anúncio, e o que veio agora não foi gravado (CA-41). */
  jaPublicado: z.literal(true).optional(),
});

export type DadosDaPublicacao = z.infer<typeof dadosDaPublicacaoSchema>;
export type DadosDaEdicao = z.infer<ReturnType<typeof dadosDaEdicaoSchema>>;
export type AnuncioPublicado = z.infer<typeof anuncioPublicadoSchema>;
