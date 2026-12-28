import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import pg from 'pg';
import { configDoBancoSchema, lerConfigOuEncerrar } from '../config.js';

// O mesmo caminho relativo vale a partir de `src/localizacao` e de `dist/localizacao`.
const PASTA = resolve(import.meta.dirname, '../../dados');
const LINHAS_POR_LOTE = 50_000;

/** Troca o conteúdo das tabelas de CEP e de centros pelo dos arquivos da pasta. Repetir dá o mesmo resultado (CA-63). */
export async function carregarCeps(urlDoBanco: string, pasta = PASTA): Promise<number> {
  const cidades = await lerLinhas(pasta, 'cidades.csv.gz');
  const ceps = await lerLinhas(pasta, 'ceps.csv.gz');
  const porCodigo = new Map(cidades.map((cidade) => [cidade[0], cidade]));

  const conexao = new pg.Client({ connectionString: urlDoBanco });
  await conexao.connect();
  try {
    await conexao.query('BEGIN');
    await conexao.query('DELETE FROM centro_da_cidade');
    await conexao.query(
      `INSERT INTO centro_da_cidade (uf, cidade, ponto)
       SELECT uf, cidade, ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
         FROM unnest($1::text[], $2::text[], $3::float8[], $4::float8[]) AS t (uf, cidade, latitude, longitude)`,
      [1, 2, 3, 4].map((coluna) => cidades.map((cidade) => cidade[coluna])),
    );
    await conexao.query('CREATE TEMP TABLE novo (LIKE cep) ON COMMIT DROP');
    for (let i = 0; i < ceps.length; i += LINHAS_POR_LOTE) {
      const lote = ceps.slice(i, i + LINHAS_POR_LOTE);
      // Um código sem cidade vira nulo, e o banco recusa a carga inteira.
      const cidadesDoLote = lote.map(([, municipio]) => porCodigo.get(municipio));
      await conexao.query(
        `INSERT INTO novo (cep, uf, cidade, ponto)
         SELECT cep, uf, cidade, ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
           FROM unnest($1::text[], $2::text[], $3::text[], $4::float8[], $5::float8[])
                AS t (cep, uf, cidade, latitude, longitude)`,
        [
          lote.map(([cep]) => cep),
          cidadesDoLote.map((cidade) => cidade?.[1]),
          cidadesDoLote.map((cidade) => cidade?.[2]),
          lote.map(([, , latitude]) => latitude),
          lote.map(([, , , longitude]) => longitude),
        ],
      );
    }
    // Só toca no que mudou: com a tabela em dia, a carga de cada subida não refaz os índices.
    await conexao.query(
      `MERGE INTO cep USING (SELECT DISTINCT ON (cep) * FROM novo ORDER BY cep) AS n ON cep.cep = n.cep
       WHEN MATCHED AND (cep.uf, cep.cidade, cep.ponto) IS DISTINCT FROM (n.uf, n.cidade, n.ponto)
         THEN UPDATE SET uf = n.uf, cidade = n.cidade, ponto = n.ponto
       WHEN NOT MATCHED THEN INSERT (cep, uf, cidade, ponto) VALUES (n.cep, n.uf, n.cidade, n.ponto)
       WHEN NOT MATCHED BY SOURCE THEN DELETE`,
    );
    await conexao.query('COMMIT');
  } finally {
    // Sem o COMMIT, o PostgreSQL desfaz tudo ao fechar a conexão.
    await conexao.end();
  }
  return ceps.length;
}

async function lerLinhas(pasta: string, arquivo: string): Promise<string[][]> {
  const linhas = gunzipSync(await readFile(resolve(pasta, arquivo))).toString('utf8').trimEnd().split('\n');
  return linhas.slice(1).map((linha) => linha.split(';'));
}

if (import.meta.main) {
  const total = await carregarCeps(lerConfigOuEncerrar(configDoBancoSchema).DATABASE_URL);
  console.log(`Tabela de CEP carregada: ${total} CEPs.`);
}
