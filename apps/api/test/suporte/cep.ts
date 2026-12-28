// Harness do endereço por CEP: o cenário da publicação mais a consulta, a sugestão, o ViaCEP falso e a tabela
// pequena de CEPs conhecidos.
// O que só depende do HTTP e do SQL já está pronto. O resto chama `aImplementar`, e o ticket completa aqui:
// nenhum teste chega lá enquanto estiver pendente.
import pg from 'pg';
import { afterAll, inject } from 'vitest';
import type { Resposta } from './ambiente.js';
import type { Aparelho } from './identidade.js';
import {
  cenarioDePublicacao,
  novoEnvio,
  PONTO_EXATO,
  type CenarioDePublicacao,
  type Envio,
  type OpcoesDaPublicacao,
} from './publicacao.js';
import { CEPS } from './tabela-de-ceps.js';

export { CENTROS, CEPS } from './tabela-de-ceps.js';

// SUPOSTOS: a spec não fixa estes valores. O ticket que os definir ajusta aqui.

export const CAMINHO = { consultar: '/localizacao/cep', sugerir: '/localizacao/cidade' } as const;

export const CODIGO = {
  naoEncontrado: 'cep_nao_encontrado',
  foraDaTabela: 'cep_fora_da_tabela',
  limite: 'limite_de_consultas',
} as const;

/** RNF-18. */
export const VARIAVEL_DO_CEP = {
  viaCep: 'VIACEP_URL',
  limite: 'CEP_LIMITE',
  periodo: 'CEP_PERIODO_EM_MINUTOS',
} as const;

export interface CepConsultado {
  uf: string;
  cidade: string;
  origem: 'cep' | 'cidade';
  rua?: string;
  bairro?: string;
}

export interface RecusaDaConsulta {
  codigo: string;
  /** Instante ISO em que a conta poderá consultar de novo. */
  proximaConsulta?: string;
}

// Fim dos supostos.

/** Fora da tabela, e o ViaCEP falso o conhece: Feira de Santana, BA. */
export const CEP_SO_DO_VIACEP = '44001999';
/** Fora da tabela e desconhecido do ViaCEP falso. */
export const CEP_DESCONHECIDO = '99999999';
/** O que o ViaCEP falso responde para os CEPs que conhece. */
export const ENDERECO_DO_VIACEP = { rua: 'Praça Municipal', bairro: 'Comércio' } as const;

export type ModoDoViaCep =
  | 'responde'
  | 'fora'
  /** Não responde antes dos 2 s (RNF-19). */
  | 'lento'
  | 'resposta-invalida'
  | 'cidade-fora-da-lista';

export interface ViaCepFalso {
  usar(modo: ModoDoViaCep): void;
  /** Quantos pedidos chegaram desde o começo do cenário. */
  chamadas(): number;
}

export interface CenarioDeCep extends CenarioDePublicacao {
  viaCep: ViaCepFalso;
  lerOrigem(anuncioId: string): Promise<string>;
  /** Todas as tabelas como texto, menos a de CEPs: para procurar um CEP gravado onde não devia. */
  despejarBanco(): Promise<string>;
}

export interface OpcoesDeCep extends OpcoesDaPublicacao {
  /** Consultas por conta no período. O ticket a leva até `criarAmbiente` e à chave do cenário. */
  limiteDeConsultas?: number;
}

export function aImplementar(oQue: string): never {
  throw new Error(`A implementar pelo ticket: ${oQue}`);
}

let conexoes: pg.Pool | undefined;

afterAll(async () => {
  await conexoes?.end();
  conexoes = undefined;
});

export async function cenarioDeCep(opcoes: OpcoesDeCep = {}): Promise<CenarioDeCep> {
  const base = await cenarioDePublicacao(opcoes);
  const banco = (conexoes ??= new pg.Pool({ connectionString: inject('urlDoBanco') }));
  return {
    ...base,
    viaCep: {
      usar: () => aImplementar('ViaCEP falso'),
      // A API ainda não o chama.
      chamadas: () => 0,
    },
    async lerOrigem(anuncioId) {
      const { rows } = await banco.query<{ origem: string }>(
        'SELECT origem_do_ponto AS origem FROM anuncio WHERE id = $1',
        [anuncioId],
      );
      return rows[0]!.origem;
    },
    async despejarBanco() {
      const { rows: tabelas } = await banco.query<{ nome: string }>(
        `SELECT tablename AS nome FROM pg_tables
          WHERE schemaname = 'public' AND tablename NOT IN ('cep', 'spatial_ref_sys')`,
      );
      const linhas: string[] = [];
      for (const { nome } of tabelas) {
        const { rows } = await banco.query<{ linha: string }>(`SELECT to_jsonb(t)::text AS linha FROM "${nome}" t`);
        linhas.push(...rows.map(({ linha }) => linha));
      }
      return linhas.join('\n');
    },
  };
}

/** `cep` vai como está; `undefined` omite o campo. */
export function consultarCep(aparelho: Aparelho, cep: unknown): Promise<Resposta> {
  return aparelho.enviarJson('POST', CAMINHO.consultar, { cep });
}

export function sugerirCidade(aparelho: Aparelho, ponto: Record<string, unknown>): Promise<Resposta> {
  return aparelho.enviarJson('POST', CAMINHO.sugerir, ponto);
}

/** O que um envio ou uma edição leva sobre o local, por origem. */
export const peloCep = (cep: string) => ({ localizacao: { origem: 'cep', cep }, uf: undefined, cidade: undefined });
export const pelaCidade = (uf: string, cidade: string) => ({ localizacao: { origem: 'cidade' }, uf, cidade });
export const peloAparelho = (uf = 'BA', cidade = 'Salvador') => ({
  localizacao: { origem: 'aparelho', ...PONTO_EXATO },
  uf,
  cidade,
});

export function envioPeloCep(cep: string = CEPS.salvador.cep): Promise<Envio> {
  return novoEnvio(peloCep(cep));
}
