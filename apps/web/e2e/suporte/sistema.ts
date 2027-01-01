// O sistema no ar, visto pelos testes. Quem o sobe e derruba é `preparacao.ts`.
// Os dados são próprios dos testes: o seed (cerca de 24) não basta para o "Ver mais" com filtro.
import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import pg from 'pg';
import { CONTA_DOS_EXEMPLOS } from '../../../api/src/seed/conta-dos-exemplos.js';

export interface AnuncioDeTeste {
  tipo?: 'perdido' | 'encontrado' | 'doacao';
  estado?: 'em_analise' | 'ativo' | 'encerrado' | 'expirado' | 'suspenso';
  titulo?: string;
  especie?: 'cachorro' | 'gato' | 'outro';
  nome?: string;
  sexo?: 'macho' | 'femea';
  cor?: string;
  bairro?: string;
  cidade?: string;
  /** Sem eles, o ponto em Salvador e a origem `aparelho`. */
  latitude?: number;
  longitude?: number;
  origemDoPonto?: 'aparelho' | 'cep' | 'cidade';
  dataDoOcorrido?: string;
  publicadoEm?: string;
  /** Quantidade de fotos (1 a 5); o padrão é 1. */
  fotos?: number;
  contato?: { nome: string; whatsapp: string };
}

export type ModoDaApi =
  | 'normal'
  | 'fora'
  /** Não responde por 10 s. */
  | 'sem-resposta'
  /** Só "saber se já pediu" e a contagem falham. */
  | 'sem-pedidos'
  /** Responde depois de 1,5 s: tempo para ver o indicador de carregamento. */
  | 'lenta'
  /** Só os pedidos com cursor falham. */
  | 'falha-na-parte-seguinte';

export interface Sistema {
  limpar(): Promise<void>;
  /** Sem `contaId`, o anúncio é da conta fictícia dos exemplos. */
  inserirAnuncio(dados?: AnuncioDeTeste, contaId?: string): Promise<string>;
  simularApi(modo: ModoDaApi): Promise<void>;
  /** Tudo o que o servidor web escreveu em stdout e stderr desde a última limpeza. */
  lerLogsDoWeb(): Promise<string[]>;
  limparLogsDoWeb(): Promise<void>;
}

/** Endereços sorteados a cada execução: `preparacao.ts` os grava no ambiente, e os testes os herdam. */
export const VARIAVEIS = {
  banco: 'E2E_URL_DO_BANCO',
  armazenamento: 'E2E_URL_DO_ARMAZENAMENTO',
  proxy: 'E2E_URL_DO_PROXY',
  controleDoProxy: 'E2E_URL_DO_CONTROLE_DO_PROXY',
  conteinerDoWeb: 'E2E_CONTEINER_DO_WEB',
} as const;

export const BUCKET = 'lost-pets-fotos';

/** A imagem enviada ao bucket para cada foto de `inserirAnuncio`. */
export const ARQUIVO_DA_FOTO = resolve(import.meta.dirname, 'foto.jpg');

export function endereco(nome: keyof typeof VARIAVEIS): string {
  const valor = process.env[VARIAVEIS[nome]];
  if (!valor) throw new Error(`${VARIAVEIS[nome]} ausente: rode os testes por \`test:e2e\`, que sobe o sistema`);
  return valor;
}

let sistema: Sistema | undefined;

export async function obterSistema(): Promise<Sistema> {
  sistema ??= criarSistema();
  return sistema;
}

function criarSistema(): Sistema {
  const banco = new pg.Pool({ connectionString: endereco('banco'), allowExitOnIdle: true });
  const armazenamento = new S3Client({
    endpoint: endereco('armazenamento'),
    forcePathStyle: true,
    region: 'us-east-1',
    // O LocalStack aceita qualquer credencial.
    credentials: { accessKeyId: 'test', secretAccessKey: 'test' },
  });
  // O Docker não apaga logs: a limpeza só marca até onde eles já foram lidos, em cada saída.
  let lidas = { stdout: 0, stderr: 0 };

  return {
    async limpar() {
      await banco.query('TRUNCATE pedido_de_contato, anuncio, anuncio_foto, anuncio_contato');
      // `sistemaComContas` apaga as contas, inclusive a dos exemplos.
      await banco.query(
        `INSERT INTO conta (id, nome, email, email_verificado, criada_em, atualizada_em)
         VALUES ($1, $2, $3, false, now(), now()) ON CONFLICT (id) DO NOTHING`,
        [CONTA_DOS_EXEMPLOS.id, CONTA_DOS_EXEMPLOS.nome, CONTA_DOS_EXEMPLOS.email],
      );
    },

    async inserirAnuncio(dados = {}, contaId = CONTA_DOS_EXEMPLOS.id) {
      const tipo = dados.tipo ?? 'perdido';
      const publicadoEm = dados.publicadoEm ?? new Date().toISOString();
      const dataDoOcorrido = dados.dataDoOcorrido ?? (tipo === 'doacao' ? null : diaEmSaoPaulo(new Date(publicadoEm)));

      const chaves = Array.from({ length: dados.fotos ?? 1 }, () => `e2e/${randomUUID()}.jpg`);
      const imagem = await readFile(ARQUIVO_DA_FOTO);
      for (const Key of chaves) {
        await armazenamento.send(
          new PutObjectCommand({ Bucket: BUCKET, Key, Body: imagem, ContentType: 'image/jpeg' }),
        );
      }

      const conexao = await banco.connect();
      try {
        await conexao.query('BEGIN');
        const { rows } = await conexao.query<{ id: string }>(
          `INSERT INTO anuncio (
             tipo, estado, titulo, descricao, especie, nome, sexo, cor, bairro, cidade, uf,
             localizacao_aproximada, data_do_ocorrido, publicado_em, conta_id,
             origem_do_ponto, desfecho, encerrado_em
           ) VALUES (
             $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'BA',
             ST_SetSRID(ST_MakePoint($14::float8, $15::float8), 4326), $11, $12, $13,
             $16, $17, $18
           ) RETURNING id`,
          [
            tipo,
            dados.estado ?? 'ativo',
            dados.titulo ?? 'Cachorro caramelo perto da praça',
            'Dócil, atende quando chamam.',
            dados.especie ?? 'cachorro',
            dados.nome,
            dados.sexo,
            dados.cor,
            dados.bairro ?? 'Centro',
            dados.cidade ?? 'Salvador',
            dataDoOcorrido,
            publicadoEm,
            contaId,
            dados.longitude ?? -38.51,
            dados.latitude ?? -12.97,
            dados.origemDoPonto ?? 'aparelho',
            // O banco exige os dois em Encerrado (CA-80).
            dados.estado === 'encerrado' ? 'outro' : null,
            dados.estado === 'encerrado' ? new Date().toISOString() : null,
          ],
        );
        const { id } = rows[0]!;
        for (const [i, chave] of chaves.entries()) {
          await conexao.query('INSERT INTO anuncio_foto (anuncio_id, ordem, chave, verificacao) VALUES ($1, $2, $3, $4)', [
            id,
            i + 1,
            chave,
            // Com todas aprovadas, a primeira edição poria o Em análise no ar.
            dados.estado === 'em_analise' ? 'retida' : 'aprovada',
          ]);
        }
        if (dados.contato) {
          await conexao.query('INSERT INTO anuncio_contato (anuncio_id, nome, whatsapp) VALUES ($1, $2, $3)', [
            id,
            dados.contato.nome,
            dados.contato.whatsapp,
          ]);
        }
        await conexao.query('COMMIT');
        return id;
      } catch (erro) {
        await conexao.query('ROLLBACK');
        throw erro;
      } finally {
        conexao.release();
      }
    },

    async simularApi(modo) {
      const resposta = await fetch(endereco('controleDoProxy'), { method: 'PUT', body: modo });
      if (!resposta.ok) throw new Error(`O proxy recusou o modo "${modo}": ${await resposta.text()}`);
    },

    async lerLogsDoWeb() {
      const { stdout, stderr } = await linhasDeLogDoWeb();
      return [...stdout.slice(lidas.stdout), ...stderr.slice(lidas.stderr)];
    },

    async limparLogsDoWeb() {
      const { stdout, stderr } = await linhasDeLogDoWeb();
      lidas = { stdout: stdout.length, stderr: stderr.length };
    },
  };
}

/** Só a instância com a demonstração ligada, que é a `baseURL` dos testes. */
async function linhasDeLogDoWeb() {
  const { stdout, stderr } = await promisify(execFile)('docker', ['logs', endereco('conteinerDoWeb')], {
    maxBuffer: 64 * 1024 * 1024,
  });
  const emLinhas = (texto: string) => texto.split(/\r?\n/).filter(Boolean);
  return { stdout: emLinhas(stdout), stderr: emLinhas(stderr) };
}

/** Banco vazio e API normal. */
export async function sistemaLimpo(): Promise<Sistema> {
  const sistema = await obterSistema();
  await sistema.simularApi('normal');
  await sistema.limpar();
  return sistema;
}

/** Instância do web com a variável de demonstração desligada. */
export const URL_SEM_DEMONSTRACAO =
  process.env.E2E_BASE_URL_SEM_DEMONSTRACAO ?? 'http://localhost:3002';

function diaEmSaoPaulo(instante: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(instante);
}

/** Dia (AAAA-MM-DD) em America/Sao_Paulo, `dias` atrás de hoje. */
export function diaHa(dias: number): string {
  return diaEmSaoPaulo(new Date(Date.now() - dias * 86_400_000));
}

/** "21 de dezembro", a partir de AAAA-MM-DD, sem deslocar o dia; com o ano quando não é o corrente em São Paulo. */
export function dataPorExtenso(dia: string): string {
  const anoCorrente = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date()).slice(0, 4);
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: dia.slice(0, 4) === anoCorrente ? undefined : 'numeric',
    timeZone: 'UTC',
  }).format(
    new Date(`${dia}T00:00:00Z`),
  );
}

export const CONTATO_SENTINELA = { nome: 'Zuleica Sentinela', whatsapp: '+5571987650123' };

export const TRECHOS_PROIBIDOS = [
  'Zuleica',
  'Sentinela',
  '987650123',
  '98765-0123',
  '-12.97',
  '-38.51',
] as const;
