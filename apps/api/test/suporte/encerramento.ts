// Harness de "Gerir anúncio": "Meus anúncios", o encerramento e o que fica gravado dele.
// A spec (issue 95) deixa caminhos e nomes para os tickets: o que é SUPOSTO fica só no primeiro bloco deste arquivo.
import { randomUUID } from 'node:crypto';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';
import { afterAll, expect, inject } from 'vitest';
import { aplicarMigrations } from '../../src/banco/migrar.js';
import type { Estado, NovoAnuncio, Resposta } from './ambiente.js';
import type { Especie, Tipo } from './contrato.js';
import type { Aparelho } from './identidade.js';
import type { CenarioDePublicacao } from './publicacao.js';

// SUPOSTOS: o ticket que definir cada nome ajusta aqui.

export type Desfecho = 'reencontrado' | 'adotado' | 'outro';

const CAMINHO_DOS_PROPRIOS = '/conta/anuncios';
const caminhoDoEncerramento = (id: string) => `/conta/anuncios/${id}/encerramento`;
/** No pedido de encerrar, na recusa por validação (`campos`) e nas respostas. */
export const CAMPO_DO_DESFECHO = 'desfecho';
export const CAMPO_DA_DATA = 'encerradoEm';
export const COLUNA = { desfecho: 'desfecho', data: 'encerrado_em' } as const;
export const ACAO_DE_ENCERRAMENTO = 'anuncio_encerrado';
/** Já Encerrado com outro desfecho: a spec pede um código próprio. */
export const CODIGO_JA_ENCERRADO = 'anuncio_ja_encerrado';

/** Um item de "Meus anúncios". Os campos são os da spec; os nomes, supostos. */
export interface ItemProprio {
  id: string;
  tipo: Tipo;
  titulo: string;
  especie: Especie;
  fotoPrincipal: string;
  cidade: string;
  uf: string;
  publicadoEm: string;
  estado: Estado;
  podeEditar: boolean;
  podeEncerrar: boolean;
  desfecho?: Desfecho;
  encerradoEm?: string;
}

export interface PaginaDosProprios {
  itens: ItemProprio[];
  proximoCursor?: string;
}

// Fim dos supostos.

/** A tabela de "Regras de domínio" da spec. */
export const DESFECHOS_DO_TIPO: Record<Tipo, readonly Desfecho[]> = {
  perdido: ['reencontrado', 'outro'],
  encontrado: ['reencontrado', 'adotado', 'outro'],
  doacao: ['adotado', 'outro'],
};

export const COMBINACOES_ACEITAS = (Object.entries(DESFECHOS_DO_TIPO) as [Tipo, readonly Desfecho[]][]).flatMap(
  ([tipo, desfechos]) => desfechos.map((desfecho) => ({ tipo, desfecho })),
);

export interface PedidoDaLista {
  cursor?: string;
  limite?: number | string;
}

export function pedirProprios(aparelho: Aparelho, pedido: PedidoDaLista = {}): Promise<Resposta> {
  const parametros = new URLSearchParams();
  if (pedido.cursor !== undefined) parametros.set('cursor', pedido.cursor);
  if (pedido.limite !== undefined) parametros.set('limite', String(pedido.limite));
  const texto = parametros.toString();
  return aparelho.get(texto ? `${CAMINHO_DOS_PROPRIOS}?${texto}` : CAMINHO_DOS_PROPRIOS);
}

export async function listarProprios(aparelho: Aparelho, pedido: PedidoDaLista = {}): Promise<PaginaDosProprios> {
  const resposta = await pedirProprios(aparelho, pedido);
  expect(resposta.status).toBe(200);
  return resposta.json<PaginaDosProprios>();
}

export const idsDe = (pagina: PaginaDosProprios) => pagina.itens.map((item) => item.id);

/** `corpo` vai como está, para mandar desfecho ausente, de outro tipo ou campo a mais. */
export const pedirEncerramento = (aparelho: Aparelho, id: string, corpo: Record<string, unknown>): Promise<Resposta> =>
  aparelho.enviarJson('POST', caminhoDoEncerramento(id), corpo);

export const encerrar = (aparelho: Aparelho, id: string, desfecho: Desfecho): Promise<Resposta> =>
  pedirEncerramento(aparelho, id, { [CAMPO_DO_DESFECHO]: desfecho });

/** Sucesso, com o desfecho e a data. Devolve a data. */
export function esperarEncerrado(resposta: Resposta, desfecho: Desfecho): string {
  expect(resposta.status).toBeGreaterThanOrEqual(200);
  expect(resposta.status).toBeLessThan(300);
  const corpo = resposta.json<Record<string, unknown>>();
  expect(corpo).toMatchObject({ [CAMPO_DO_DESFECHO]: desfecho, [CAMPO_DA_DATA]: expect.stringMatching(/Z$/) });
  return corpo[CAMPO_DA_DATA] as string;
}

let conexoes: pg.Pool | undefined;
const bancoDosTestes = () => (conexoes ??= new pg.Pool({ connectionString: inject('urlDoBanco') }));

afterAll(async () => {
  await conexoes?.end();
  conexoes = undefined;
});

/** SQL direto em um anúncio, como faria quem contorna a API (CA-80). Propaga a recusa do PostgreSQL. */
export async function gravarDireto(
  id: string,
  { estado, desfecho, encerradoEm }: { estado: Estado; desfecho: string | null; encerradoEm: string | null },
): Promise<void> {
  await bancoDosTestes().query(
    `UPDATE anuncio SET estado = $2, ${COLUNA.desfecho} = $3, ${COLUNA.data} = $4 WHERE id = $1`,
    [id, estado, desfecho, encerradoEm],
  );
}

export interface EncerramentoGravado {
  estado: Estado;
  desfecho: Desfecho | null;
  encerradoEm: string | null;
}

export async function lerEncerramento(id: string): Promise<EncerramentoGravado> {
  const { rows } = await bancoDosTestes().query<{ estado: Estado; desfecho: Desfecho | null; data: Date | null }>(
    `SELECT estado, ${COLUNA.desfecho} AS desfecho, ${COLUNA.data} AS data FROM anuncio WHERE id = $1`,
    [id],
  );
  const { estado, desfecho, data } = rows[0]!;
  return { estado, desfecho, encerradoEm: data?.toISOString() ?? null };
}

/**
 * Um anúncio que já nasce Encerrado. Entra Ativo e muda em um só comando, porque o banco passa a recusar Encerrado sem
 * desfecho e data (CA-80).
 */
export async function gravarEncerrado(
  cenario: CenarioDePublicacao,
  contaId: string,
  {
    desfecho = 'outro',
    encerradoEm = new Date().toISOString(),
    ...parcial
  }: Partial<NovoAnuncio> & { desfecho?: Desfecho; encerradoEm?: string } = {},
): Promise<string> {
  const id = await cenario.inserirAnuncioDe(contaId, { ...parcial, estado: 'ativo' });
  await gravarDireto(id, { estado: 'encerrado', desfecho, encerradoEm });
  return id;
}

export async function registrosDeEncerramento(cenario: CenarioDePublicacao) {
  return (await cenario.lerRegistros()).filter((registro) => registro.acao === ACAO_DE_ENCERRAMENTO);
}

const PASTA_DAS_MIGRATIONS = resolve(import.meta.dirname, '../../drizzle');
/** A última antes desta feature. */
const ULTIMA_MIGRATION_ANTERIOR = '0012_indice_do_local';

/**
 * Um banco à parte, no mesmo PostGIS, parado nas migrations anteriores a esta feature: para gravar o que existia antes
 * e só então aplicar o resto.
 */
export async function bancoAnteriorAoEncerramento() {
  const nome = `anterior_${randomUUID().replaceAll('-', '')}`;
  await bancoDosTestes().query(`CREATE DATABASE ${nome}`);
  const url = new URL(inject('urlDoBanco'));
  url.pathname = `/${nome}`;

  const pasta = await mkdtemp(join(tmpdir(), 'migrations-'));
  await cp(PASTA_DAS_MIGRATIONS, pasta, { recursive: true });
  const caminhoDoDiario = join(pasta, 'meta', '_journal.json');
  const diario = JSON.parse(await readFile(caminhoDoDiario, 'utf8')) as { entries: { tag: string }[] };
  const ultima = diario.entries.findIndex(({ tag }) => tag === ULTIMA_MIGRATION_ANTERIOR);
  expect(ultima).toBeGreaterThanOrEqual(0);
  await writeFile(caminhoDoDiario, JSON.stringify({ ...diario, entries: diario.entries.slice(0, ultima + 1) }));

  const conexao = new pg.Client({ connectionString: url.toString() });
  await conexao.connect();
  await migrate(drizzle(conexao), { migrationsFolder: pasta });

  return {
    conexao,
    aplicarAsDemais: () => aplicarMigrations(url.toString()),
    async fechar() {
      await conexao.end();
      await rm(pasta, { recursive: true, force: true });
      await bancoDosTestes().query(`DROP DATABASE ${nome} WITH (FORCE)`);
    },
  };
}
