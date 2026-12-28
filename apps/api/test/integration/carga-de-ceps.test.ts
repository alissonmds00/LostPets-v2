// Carga da tabela de CEPs (CA-63) e a origem do ponto no que já existia (CA-60).
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import pg from 'pg';
import { afterAll, describe, expect, inject, test } from 'vitest';
import { aplicarMigrations } from '../../src/banco/migrar.js';
import { carregarCeps } from '../../src/localizacao/carregar.js';
import { cenarioDePublicacao } from '../suporte/publicacao.js';
import { carregarTabelaPequena, CEPS } from '../suporte/tabela-de-ceps.js';

/** O comando de carga sobre um banco só dele, para não mexer na tabela dos outros testes. */
interface CargaDeTeste {
  /** Sem linhas, carrega o arquivo versionado. */
  carregar(linhas?: readonly (typeof CEPS)[keyof typeof CEPS][]): Promise<void>;
  /** Cada linha da tabela como texto, em ordem. */
  lerTabela(): Promise<string[]>;
  cidadeDoCep(cep: string): Promise<{ uf: string; cidade: string } | undefined>;
  encerrar(): Promise<void>;
}

let cargaDeTeste: CargaDeTeste | undefined;

afterAll(() => cargaDeTeste?.encerrar());

async function cargaEmBancoProprio(): Promise<CargaDeTeste> {
  if (cargaDeTeste) return cargaDeTeste;
  await consultar('CREATE DATABASE carga_de_ceps');
  const url = new URL(inject('urlDoBanco'));
  url.pathname = '/carga_de_ceps';
  await aplicarMigrations(url.href);
  const banco = new pg.Client({ connectionString: url.href });
  await banco.connect();
  return (cargaDeTeste = {
    async carregar(linhas) {
      if (linhas) await carregarTabelaPequena(url.href, linhas);
      else await carregarCeps(url.href);
    },
    async lerTabela() {
      const { rows } = await banco.query<{ linha: string }>('SELECT t::text AS linha FROM cep t ORDER BY cep');
      return rows.map(({ linha }) => linha);
    },
    async cidadeDoCep(cep) {
      return (await banco.query<{ uf: string; cidade: string }>('SELECT uf, cidade FROM cep WHERE cep = $1', [cep])).rows[0];
    },
    async encerrar() {
      await banco.end();
      await consultar('DROP DATABASE carga_de_ceps');
    },
  });
}

/** Um banco com as migrations de antes desta feature e um anúncio gravado nele. */
async function anuncioAntigoDepoisDeMigrar(): Promise<{ origem: string }> {
  // Uma cópia de `drizzle/` com o diário cortado na 0008.
  const pasta = await mkdtemp(join(tmpdir(), 'drizzle-'));
  await cp(resolve(import.meta.dirname, '../../drizzle'), pasta, { recursive: true });
  const diario = join(pasta, 'meta/_journal.json');
  const { entries, ...resto } = JSON.parse(await readFile(diario, 'utf8')) as { entries: { idx: number }[] };
  await writeFile(diario, JSON.stringify({ ...resto, entries: entries.filter(({ idx }) => idx <= 8) }));

  await consultar('CREATE DATABASE migracao_antiga');
  const url = new URL(inject('urlDoBanco'));
  url.pathname = '/migracao_antiga';
  const banco = new pg.Client({ connectionString: url.href });
  await banco.connect();
  try {
    await migrate(drizzle(banco), { migrationsFolder: pasta });
    await banco.query(
      `INSERT INTO anuncio (tipo, estado, titulo, descricao, especie, bairro, cidade, uf,
                            localizacao_aproximada, publicado_em)
       VALUES ('doacao', 'expirado', 'Anúncio antigo', 'Publicado antes da origem.', 'gato', 'Centro', 'Salvador', 'BA',
               ST_SetSRID(ST_MakePoint(-38.51, -12.97), 4326), now())`,
    );
    await aplicarMigrations(url.href);
    const { rows } = await banco.query<{ origem: string }>('SELECT origem_do_ponto AS origem FROM anuncio');
    return rows[0]!;
  } finally {
    await banco.end();
    await consultar('DROP DATABASE migracao_antiga');
    await rm(pasta, { recursive: true });
  }
}

/** CEPs conhecidos e presentes no arquivo. */
const AMOSTRA = [
  { cep: '01001000', uf: 'SP', cidade: 'São Paulo' },
  { cep: '40020460', uf: 'BA', cidade: 'Salvador' },
  { cep: '53990000', uf: 'PE', cidade: 'Fernando de Noronha' },
];

describe('CA-63 a carga é repetível', () => {
  test('CA-63 rodar de novo sobre a tabela cheia não muda nem duplica', async () => {
    // Arrange
    const carga = await cargaEmBancoProprio();
    await carga.carregar(Object.values(CEPS));
    const antes = await carga.lerTabela();
    // Act
    await carga.carregar(Object.values(CEPS));
    // Assert
    expect(antes).toHaveLength(Object.values(CEPS).length);
    expect(await carga.lerTabela()).toEqual(antes);
  });

  test('CA-63 um CEP repetido no arquivo vira uma linha só', async () => {
    // Arrange
    const carga = await cargaEmBancoProprio();
    // Act
    await carga.carregar([CEPS.salvador, CEPS.salvador]);
    // Assert
    expect(await carga.lerTabela()).toHaveLength(1);
  });

  // A carga inteira, cerca de 1 milhão de linhas: só aqui, com prazo maior.
  test('CA-63 o arquivo versionado carrega duas vezes e a amostra bate', { timeout: 600_000 }, async () => {
    // Arrange
    const carga = await cargaEmBancoProprio();
    await carga.carregar();
    const total = (await carga.lerTabela()).length;
    // Act
    await carga.carregar();
    // Assert
    expect((await carga.lerTabela()).length).toBe(total);
    for (const { cep, uf, cidade } of AMOSTRA) expect(await carga.cidadeDoCep(cep)).toEqual({ uf, cidade });
  });
});

async function consultar<Linha extends pg.QueryResultRow>(sql: string): Promise<Linha[]> {
  const banco = new pg.Client({ connectionString: inject('urlDoBanco') });
  await banco.connect();
  try {
    return (await banco.query<Linha>(sql)).rows;
  } finally {
    await banco.end();
  }
}

describe('CA-60 todo anúncio tem origem', () => {
  test('CA-60 os anúncios que já existiam ficam com aparelho', async () => {
    // Arrange e act
    const { origem } = await anuncioAntigoDepoisDeMigrar();
    // Assert
    expect(origem).toBe('aparelho');
  });

  test('CA-60 os exemplos ficam com aparelho', async () => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    // Act
    await cenario.executarSeed();
    // Assert
    expect(await consultar('SELECT DISTINCT origem_do_ponto AS origem FROM anuncio')).toEqual([{ origem: 'aparelho' }]);
  });

  test.for(['NULL', "'mapa'"])('CA-60 o banco recusa a origem %s', async (valor) => {
    // Arrange
    const cenario = await cenarioDePublicacao();
    await cenario.executarSeed();
    // Act e assert
    await expect(consultar(`UPDATE anuncio SET origem_do_ponto = ${valor}`)).rejects.toThrow(/origem/);
  });
});
