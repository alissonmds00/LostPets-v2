// Harness de integração: a API por HTTP sobre um PostGIS descartável (ver `banco-descartavel.ts`).
import type { AddressInfo } from 'node:net';
import { DeleteObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { Redis } from 'ioredis';
import pg from 'pg';
import { afterAll, inject } from 'vitest';
import type { Estado } from '../../src/anuncios/esquema.js';
import { criarApp } from '../../src/app.js';
import { criarClienteS3 } from '../../src/armazenamento/armazenamento.js';
import { configDaApiSchema, lerConfig } from '../../src/config.js';
import { VersaoDosTermos } from '../../src/identidade/termos.js';
import { CONTA_DOS_EXEMPLOS } from '../../src/seed/conta-dos-exemplos.js';
import { criarProxy, operacoesDeFalha, type Proxy } from './ambiente-falhas.js';
import { operacoesDoSeed } from './ambiente-seed.js';
import type { Especie, Porte, Sexo, Tipo } from './contrato.js';
import { criarViaCepFalso, type ViaCepFalso } from './viacep-falso.js';

export type { Estado };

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
  /** Sem ela, `aparelho`. */
  origemDoPonto?: 'aparelho' | 'cep' | 'cidade';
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
  get(caminho: string, cabecalhos?: Record<string, string>): Promise<Resposta>;
  /** Também esvazia o bucket e o Redis. */
  limparBanco(): Promise<void>;
  /**
   * Grava com SQL direto, sem validação da aplicação (o CA-18 depende disso) e devolve o id.
   * Em recusa, propaga o erro do PostgreSQL com o `code` (SQLSTATE).
   * Sem `contaId`, o anúncio é da conta fictícia dos exemplos.
   */
  inserirAnuncio(dados: NovoAnuncio, contaId?: string): Promise<string>;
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
  /** O banco mantém a conexão e não responde. */
  silenciarBanco(): Promise<void>;
  /** O banco confirma a próxima transação, e a API não fica sabendo. */
  perderRespostaDoCommit(): Promise<void>;
  restaurarBanco(): Promise<void>;
  derrubarArmazenamento(): Promise<void>;
  /** Mantém a conexão e não responde. */
  silenciarArmazenamento(): Promise<void>;
  /** Grava `quantas` fotos e falha nas seguintes. */
  falharArmazenamentoDepoisDe(quantas: number): Promise<void>;
  restaurarArmazenamento(): Promise<void>;
  /** `LOCK TABLE ... ACCESS EXCLUSIVE` em outra conexão. Devolve a função que libera. */
  bloquearLeituraDeAnuncios(): Promise<() => Promise<void>>;
  /** Como a anterior, mas quem só lê passa. */
  bloquearGravacaoDeAnuncios(): Promise<() => Promise<void>>;
  /** Consultas da API ainda em execução em `pg_stat_activity`. */
  contarConsultasEmAndamento(): Promise<number>;
  /** Só as que esperam por um bloqueio. */
  contarConsultasBloqueadas(): Promise<number>;
  /** O PostgreSQL as cancela agora, com o mesmo SQLSTATE do prazo da consulta (57014). Devolve quantas eram. */
  cancelarConsultasBloqueadas(): Promise<number>;
  viaCep: ViaCepFalso;
  /** Para o worker usar os mesmos serviços, com as mesmas falhas, e escrever nos mesmos logs (ver `moderacao.ts`). */
  doWorker: { variaveis: Record<string, string>; destinoDoLog: { write(linha: string): void }; redis: Proxy };
  lerLogs(): string[];
  limparLogs(): void;
}

/** O que as operações do harness recebem para agir direto no banco. */
export interface ContextoDoAmbiente {
  urlDoBanco: string;
  /** Conexões próprias dos testes, separadas das da API. */
  banco: pg.Pool;
  /** Caminho da API até o banco, que as simulações de falha controlam. */
  proxy: Proxy;
  /** O mesmo, até o armazenamento. */
  proxyDoArmazenamento: Proxy;
}

/**
 * De todos os ambientes do arquivo: o `nestjs-pino` só tem um logger por processo, e o que o Nest registra vai sempre para
 * o destino do primeiro.
 */
const logs: string[] = [];

const encerramentos: (() => Promise<void>)[] = [];

// Vale para o arquivo de teste que importa este módulo.
afterAll(async () => {
  for (const encerrar of encerramentos.splice(0).reverse()) await encerrar();
});

let ambiente: Promise<Ambiente> | undefined;

/** Um só ambiente por arquivo de teste. */
export function obterAmbiente(): Promise<Ambiente> {
  ambiente ??= criarAmbiente().then((criado) => criado.ambiente);
  return ambiente;
}


/** Os limites de pedidos de contato. SUPOSTOS: o ticket que os definir ajusta os nomes aqui. */
export const VARIAVEL_DO_CONTATO = {
  em24Horas: 'CONTATO_LIMITE_EM_24_HORAS',
  em30Dias: 'CONTATO_LIMITE_EM_30_DIAS',
} as const;

/** A API no ar, com o que o harness da autenticação precisa para ir além das leituras públicas. */
export async function criarAmbiente({
  comHttps = false,
  limiteDeErrosDeSenha = 5,
  tamanhoDaFoto = 3 * 1024 * 1024,
  limiteDeAnuncios = 5,
  periodoEmDias = 30,
  limiteDeConsultas = 30,
  /** Variáveis de ambiente que trocam as de baixo. */
  variaveis = {} as Record<string, string>,
} = {}): Promise<{
  ambiente: Ambiente;
  urlDaApi: string;
  urlDoSite: string;
  banco: pg.Pool;
  versaoDosTermos: VersaoDosTermos;
}> {
  const urlDoBanco = inject('urlDoBanco');
  const banco = new pg.Pool({ connectionString: urlDoBanco });
  // A simulação de queda encerra conexões ociosas; sem ouvinte, isso derrubaria o processo de teste.
  banco.on('error', () => {});
  encerramentos.push(() => banco.end());

  const proxy = await criarProxy(urlDoBanco);
  encerramentos.push(() => proxy.fechar());

  // Endereços públicos fictícios: só aparecem em redirecionamentos, que os testes não seguem.
  const protocolo = comHttps ? 'https' : 'http';
  const urlDoSite = `${protocolo}://web.test`;

  const armazenamento = inject('armazenamento');
  const s3 = criarClienteS3(armazenamento);
  const Bucket = armazenamento.bucket;
  const proxyDoArmazenamento = await criarProxy(armazenamento.endpoint);
  encerramentos.push(() => proxyDoArmazenamento.fechar());

  const urlDoRedis = inject('urlDoRedis');
  const redis = new Redis(urlDoRedis);
  encerramentos.push(async () => redis.disconnect());
  const proxyDoRedis = await criarProxy(urlDoRedis);
  encerramentos.push(() => proxyDoRedis.fechar());

  const viaCep = await criarViaCepFalso();
  encerramentos.push(() => viaCep.fechar());

  const destinoDoLog = { write: (linha: string) => void logs.push(linha.trimEnd()) };
  const todas = {
    DATABASE_URL: proxy.url,
    REDIS_URL: proxyDoRedis.url,
    API_PORT: '3001', // Só para validar: a escuta abaixo usa uma porta livre.
    FOTOS_URL_BASE: 'http://fotos.test/lost-pets-fotos',
    S3_ENDPOINT: proxyDoArmazenamento.url,
    S3_BUCKET: Bucket,
    S3_ACCESS_KEY_ID: armazenamento.accessKeyId,
    S3_SECRET_ACCESS_KEY: armazenamento.secretAccessKey,
    WEB_URL: urlDoSite,
    API_URL_PUBLICA: `${protocolo}://api.test`,
    GOOGLE_CLIENT_ID: 'cliente-de-teste',
    GOOGLE_CLIENT_SECRET: 'ficticio',
    SEGREDO_DA_SESSAO: 'valor-ficticio-dos-testes-de-integracao',
    SENHA_LIMITE_DE_ERROS: String(limiteDeErrosDeSenha),
    SENHA_BLOQUEIO_EM_MINUTOS: '15',
    VIACEP_URL: viaCep.url,
    CEP_LIMITE: String(limiteDeConsultas),
    CEP_PERIODO_EM_MINUTOS: '10',
    FOTO_TAMANHO_MAXIMO_EM_BYTES: String(tamanhoDaFoto),
    ANUNCIOS_LIMITE: String(limiteDeAnuncios),
    ANUNCIOS_PERIODO_EM_DIAS: String(periodoEmDias),
    [VARIAVEL_DO_CONTATO.em24Horas]: '5',
    [VARIAVEL_DO_CONTATO.em30Dias]: '20',
    ...variaveis,
  };
  const app = await criarApp(lerConfig(configDaApiSchema, todas), destinoDoLog);
  await app.listen(0, '127.0.0.1');
  encerramentos.push(() => app.close());
  const { port } = app.getHttpServer().address() as AddressInfo;
  const urlDaApi = `http://127.0.0.1:${port}`;

  const contexto: ContextoDoAmbiente = { urlDoBanco, banco, proxy, proxyDoArmazenamento };
  const ambiente: Ambiente = {
    ...operacoesDoSeed(contexto),
    ...operacoesDeFalha(contexto),

    async get(caminho, cabecalhos) {
      const resposta = await fetch(`${urlDaApi}${caminho}`, { headers: cabecalhos });
      return lerResposta(resposta);
    },

    async limparBanco() {
      // O banco recusa esvaziar a auditoria: só aqui, o gatilho é desligado na mesma transação (a do comando inteiro).
      await banco.query(`
        ALTER TABLE registro_de_auditoria DISABLE TRIGGER USER;
        TRUNCATE pedido_de_contato, anuncio, anuncio_foto, anuncio_contato, conta, credencial, sessao, aceite, tentativa_de_senha,
          registro_de_auditoria, consulta_de_cep;
        ALTER TABLE registro_de_auditoria ENABLE TRIGGER USER;
      `);
      // Como a migration a deixa em um banco novo.
      await banco.query(
        `INSERT INTO conta (id, nome, email, email_verificado, criada_em, atualizada_em)
         VALUES ($1, $2, $3, false, now(), now())`,
        [CONTA_DOS_EXEMPLOS.id, CONTA_DOS_EXEMPLOS.nome, CONTA_DOS_EXEMPLOS.email],
      );
      // Uma página (até 1000 chaves) sobra para um teste.
      const { Contents = [] } = await s3.send(new ListObjectsV2Command({ Bucket }));
      for (const { Key } of Contents) await s3.send(new DeleteObjectCommand({ Bucket, Key }));
      await redis.flushall();
    },

    async inserirAnuncio(dados, contaId = CONTA_DOS_EXEMPLOS.id) {
      const conexao = await banco.connect();
      const { desfecho, encerradoEm } = encerramentoDe(dados.estado);
      try {
        await conexao.query('BEGIN');
        const { rows } = await conexao.query<{ id: string }>(
          `INSERT INTO anuncio (
             tipo, estado, titulo, descricao, especie, nome, sexo, porte, cor, ponto_de_referencia,
             bairro, cidade, uf, localizacao_aproximada, publicado_em, data_do_ocorrido, conta_id,
             origem_do_ponto, desfecho, encerrado_em
           ) VALUES (
             $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
             $11, $12, $13, ST_SetSRID(ST_MakePoint($14::float8, $15::float8), 4326), $16, $17, $18,
             $19, $20, $21
           ) RETURNING id`,
          [
            dados.tipo, dados.estado, dados.titulo, dados.descricao, dados.especie,
            dados.nome, dados.sexo, dados.porte, dados.cor, dados.pontoDeReferencia,
            dados.bairro, dados.cidade, dados.uf, dados.longitude, dados.latitude,
            dados.publicadoEm, dados.dataDoOcorrido, contaId, dados.origemDoPonto ?? 'aparelho',
            desfecho, encerradoEm,
          ],
        );
        const { id } = rows[0]!;
        for (const foto of dados.fotos) await gravarFoto(conexao, id, foto);
        await conexao.query('COMMIT');
        return id;
      } catch (erro) {
        await conexao.query('ROLLBACK');
        throw erro;
      } finally {
        conexao.release();
      }
    },

    async inserirContato(anuncioId, contato) {
      await banco.query('INSERT INTO anuncio_contato (anuncio_id, nome, whatsapp) VALUES ($1, $2, $3)', [
        anuncioId,
        contato.nome,
        contato.whatsapp,
      ]);
    },

    async inserirFoto(anuncioId, foto) {
      await gravarFoto(banco, anuncioId, foto);
    },

    async mudarEstado(anuncioId, estado) {
      const { desfecho, encerradoEm } = encerramentoDe(estado);
      await banco.query('UPDATE anuncio SET estado = $2, desfecho = $3, encerrado_em = $4 WHERE id = $1', [
        anuncioId,
        estado,
        desfecho,
        encerradoEm,
      ]);
    },

    viaCep,
    doWorker: { variaveis: todas, destinoDoLog, redis: proxyDoRedis },
    lerLogs: () => [...logs],
    limparLogs() {
      logs.length = 0;
    },
  };
  return { ambiente, urlDaApi, urlDoSite, banco, versaoDosTermos: app.get(VersaoDosTermos, { strict: false }) };
}

/** O banco exige desfecho e data em Encerrado, e os recusa nos outros estados (CA-80). */
function encerramentoDe(estado: Estado) {
  const encerrado = estado === 'encerrado';
  return { desfecho: encerrado ? 'outro' : null, encerradoEm: encerrado ? new Date().toISOString() : null };
}

export async function lerResposta(resposta: Response): Promise<Resposta> {
  const texto = await resposta.text();
  return {
    status: resposta.status,
    texto,
    cabecalhos: Object.fromEntries(resposta.headers),
    json: <T>() => JSON.parse(texto) as T,
  };
}

async function gravarFoto(conexao: pg.Pool | pg.PoolClient, anuncioId: string, foto: NovaFoto) {
  await conexao.query("INSERT INTO anuncio_foto (anuncio_id, ordem, chave, verificacao) VALUES ($1, $2, $3, 'aprovada')", [
    anuncioId,
    foto.ordem,
    foto.chave,
  ]);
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
