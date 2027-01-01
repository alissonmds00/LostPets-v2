import { z } from 'zod';

/** Sem a barra final, para receber o caminho. */
const urlBase = z.url({ protocol: /^https?$/ }).transform((url) => url.replace(/\/+$/, ''));

const urlDoBanco = z.url({ protocol: /^postgres(ql)?$/ });

/** Cada comando valida só as variáveis que usa. */
export const configDoBancoSchema = z.object({ DATABASE_URL: urlDoBanco });

const urlDoRedis = z.url({ protocol: /^rediss?$/ });

export const configDoRedisSchema = z.object({ REDIS_URL: urlDoRedis });

const configDoArmazenamentoSchema = z.object({
  S3_ENDPOINT: z.url({ protocol: /^https?$/ }),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),
});

export type ConfigDoArmazenamento = z.output<typeof configDoArmazenamentoSchema>;

export const configDoSeedSchema = z.object({ DATABASE_URL: urlDoBanco, ...configDoArmazenamentoSchema.shape });

export const configDaApiSchema = z.object({
  DATABASE_URL: urlDoBanco,
  REDIS_URL: urlDoRedis,
  API_PORT: z.coerce.number().int().min(1).max(65_535),
  FOTOS_URL_BASE: urlBase,
  ...configDoArmazenamentoSchema.shape,
  /** Endereços do site e da API vistos pelo navegador. */
  WEB_URL: urlBase,
  API_URL_PUBLICA: urlBase,
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  /** Assina o cookie de sessão. */
  SEGREDO_DA_SESSAO: z.string().min(32),
  /** Erros de senha na mesma conta que a bloqueiam. */
  SENHA_LIMITE_DE_ERROS: z.coerce.number().int().min(1),
  /** Vale para a janela em que os erros somam e para a duração do bloqueio. */
  SENHA_BLOQUEIO_EM_MINUTOS: z.coerce.number().int().min(1),
  /** Sem o `/ws` dos caminhos. */
  VIACEP_URL: urlBase,
  /** Consultas de CEP que cada conta faz dentro do período. */
  CEP_LIMITE: z.coerce.number().int().min(1),
  /** Minutos contados para trás a partir de cada consulta. */
  CEP_PERIODO_EM_MINUTOS: z.coerce.number().int().min(1),
  /** De cada foto enviada; o do envio inteiro é calculado a partir dele. */
  FOTO_TAMANHO_MAXIMO_EM_BYTES: z.coerce.number().int().min(1),
  /** Quantos anúncios cada conta publica dentro do período. */
  ANUNCIOS_LIMITE: z.coerce.number().int().min(1),
  /** Dias de 24 horas, contados para trás a partir de cada envio. */
  ANUNCIOS_PERIODO_EM_DIAS: z.coerce.number().int().min(1),
  /** Contatos que cada conta pede em janelas corridas de 24 horas e de 30 dias. */
  CONTATO_LIMITE_EM_24_HORAS: z.coerce.number().int().min(1),
  CONTATO_LIMITE_EM_30_DIAS: z.coerce.number().int().min(1),
});

export type Config = z.output<typeof configDaApiSchema>;

export const configDoWorkerSchema = z.object({
  DATABASE_URL: urlDoBanco,
  REDIS_URL: urlDoRedis,
  ...configDoArmazenamentoSchema.shape,
  /** Com o `/v1`. */
  OPENAI_URL: urlBase,
  OPENAI_API_KEY: z.string().min(1),
  /** De cada chamada. */
  OPENAI_PRAZO_EM_MS: z.coerce.number().int().min(1),
  /** A primeira espera entre as tentativas; cada uma das outras é o dobro da anterior. */
  VERIFICACAO_ATRASO_EM_MS: z.coerce.number().int().min(1),
});

export type ConfigDoWorker = z.output<typeof configDoWorkerSchema>;

export const CONFIG = Symbol('CONFIG');

/** A mensagem cita só os nomes das variáveis: o valor pode ser um segredo. */
export class ErroDeConfiguracao extends Error {}

export function lerConfig<T extends z.ZodObject>(
  schema: T,
  variaveis: Record<string, string | undefined> = process.env,
): z.output<T> {
  const resultado = schema.safeParse(variaveis);
  if (resultado.success) return resultado.data;
  const nomes = new Set(resultado.error.issues.map((problema) => String(problema.path[0])));
  const problemas = [...nomes].map((nome) => `  ${nome}: ${variaveis[nome] ? 'inválida' : 'ausente'}`);
  throw new ErroDeConfiguracao(
    ['Configuração inválida. Confira as variáveis de ambiente (ver .env.example):', ...problemas].join('\n'),
  );
}

/** Para os pontos de entrada: em configuração inválida, avisa e encerra o processo. */
export function lerConfigOuEncerrar<T extends z.ZodObject>(schema: T): z.output<T> {
  try {
    return lerConfig(schema);
  } catch (erro) {
    if (!(erro instanceof ErroDeConfiguracao)) throw erro;
    console.error(erro.message);
    process.exit(1);
  }
}
