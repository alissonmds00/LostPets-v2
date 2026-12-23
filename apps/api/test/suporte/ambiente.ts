// Harness de integração: hoje só o contrato e as fábricas de dados.
// TODO(walking skeleton): implementar `obterAmbiente` com PostgreSQL + PostGIS descartável
// (Testcontainers), armazenamento S3 (LocalStack) e a API NestJS acessada por HTTP.
// Nenhum teste chega a chamar `obterAmbiente` enquanto estiver pendente.
import type { Especie, Porte, Sexo, Tipo } from './contrato.js';

export type Estado = 'em_analise' | 'ativo' | 'encerrado' | 'expirado' | 'suspenso';

export const ESTADOS_NAO_ATIVOS = ['em_analise', 'encerrado', 'expirado', 'suspenso'] as const;

export interface NovaFoto {
  ordem: number;
  chave: string;
}

export interface NovoAnuncio {
  tipo: Tipo;
  estado: Estado;
  titulo: string;
  descricao: string;
  especie: Especie;
  nome?: string;
  sexo?: Sexo;
  porte?: Porte;
  cor?: string;
  pontoDeReferencia?: string;
  bairro: string;
  cidade: string;
  uf: string;
  latitude: number;
  longitude: number;
  /** ISO 8601 repassado ao banco como texto: preserva microssegundos. */
  publicadoEm: string;
  /** Só o dia (AAAA-MM-DD). `null` grava o campo vazio. */
  dataDoOcorrido: string | null;
  fotos: NovaFoto[];
}

export interface Contato {
  nome: string;
  whatsapp: string;
}

export interface Resposta {
  status: number;
  texto: string;
  cabecalhos: Record<string, string>;
  json<T>(): T;
}

export interface Ambiente {
  get(caminho: string): Promise<Resposta>;
  limparBanco(): Promise<void>;
  /**
   * Grava com SQL direto, sem validação da aplicação (o CA-18 depende disso) e devolve o id.
   * Em recusa, propaga o erro do PostgreSQL com o `code` (SQLSTATE).
   */
  inserirAnuncio(dados: NovoAnuncio): Promise<string>;
  inserirContato(anuncioId: string, contato: Contato): Promise<void>;
  inserirFoto(anuncioId: string, foto: NovaFoto): Promise<void>;
  mudarEstado(anuncioId: string, estado: Estado): Promise<void>;
  /** `hoje` é o dia de referência das datas relativas; sem ele, vale o relógio. */
  executarSeed(opcoes?: { hoje: Date }): Promise<void>;
  contarGravados(): Promise<{ anuncios: number; contatos: number; fotos: number; arquivos: number }>;
  listarGravados(): Promise<
    { id: string; fotos: number; publicadoEm: string; dataDoOcorrido: string | null }[]
  >;
  derrubarBanco(): Promise<void>;
  restaurarBanco(): Promise<void>;
  /** `LOCK TABLE ... ACCESS EXCLUSIVE` em outra conexão. Devolve a função que libera. */
  bloquearLeituraDeAnuncios(): Promise<() => Promise<void>>;
  /** Consultas da API ainda em execução em `pg_stat_activity`. */
  contarConsultasEmAndamento(): Promise<number>;
  lerLogs(): string[];
  limparLogs(): void;
}

export async function obterAmbiente(): Promise<Ambiente> {
  throw new Error('TODO(walking skeleton): harness de integração ainda não implementado');
}

export async function ambienteLimpo(): Promise<Ambiente> {
  const ambiente = await obterAmbiente();
  await ambiente.limparBanco();
  ambiente.limparLogs();
  return ambiente;
}

export function diaEmSaoPaulo(instante: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(instante);
}

/** `minutos` antes de um instante fixo no passado: publicações com ordem previsível. */
export function publicadoHa(minutos: number): string {
  return new Date(Date.UTC(2026, 0, 15, 12, 0, 0) - minutos * 60_000).toISOString();
}

export function novoAnuncio(parcial: Partial<NovoAnuncio> = {}): NovoAnuncio {
  const tipo = parcial.tipo ?? 'perdido';
  const publicadoEm = parcial.publicadoEm ?? publicadoHa(0);
  return {
    estado: 'ativo',
    titulo: 'Cachorro caramelo perto da praça',
    descricao: 'Dócil, atende pelo nome.',
    especie: 'cachorro',
    bairro: 'Centro',
    cidade: 'Salvador',
    uf: 'BA',
    latitude: -12.97,
    longitude: -38.51,
    fotos: [{ ordem: 1, chave: 'testes/foto-1.jpg' }],
    dataDoOcorrido: tipo === 'doacao' ? null : diaEmSaoPaulo(new Date(publicadoEm)),
    ...parcial,
    tipo,
    publicadoEm,
  };
}

/** Valores improváveis de aparecer por acaso, para procurar vazamento. */
export const CONTATO_SENTINELA: Contato = {
  nome: 'Zuleica Sentinela',
  whatsapp: '+5571987650123',
};

export const TRECHOS_PROIBIDOS = [
  'Zuleica',
  'Sentinela',
  '987650123',
  '98765-0123',
  '-12.97',
  '-38.51',
  'E6100000', // prefixo de um ponto PostGIS (EWKB, SRID 4326)
] as const;
