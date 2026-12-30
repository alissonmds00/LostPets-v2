// CA-74: a consulta por raio usa o índice espacial. Lê o plano da consulta que a própria API fez, sem forçar o
// planejador e sem depender do nome do índice.
import pg from 'pg';
import { afterAll, describe, expect, inject, test, vi } from 'vitest';
import { ambienteLimpo, type Ambiente } from '../suporte/ambiente.js';
import { BASE, listar, popularVolume, type Busca } from '../suporte/busca.js';

const banco = new pg.Pool({ connectionString: inject('urlDoBanco') });
afterAll(() => banco.end());

/** A consulta de `anuncio` que a API mandou ao PostgreSQL para este pedido. A API roda no processo do teste. */
async function consultaDaLista(amb: Ambiente, busca: Busca) {
  const espiao = vi.spyOn(pg.Client.prototype, 'query');
  try {
    await listar(amb, busca);
    const chamadas = espiao.mock.calls as unknown as [string | { text: string; values?: unknown[] }, unknown?][];
    const consultas = chamadas
      .map(([consulta, valores]) => ({
        texto: typeof consulta === 'string' ? consulta : consulta.text,
        valores: Array.isArray(valores) ? valores : typeof consulta === 'string' ? [] : (consulta.values ?? []),
      }))
      .filter(({ texto }) => /from\s+"?anuncio"?\s/i.test(texto));
    expect(consultas).toHaveLength(1);
    return consultas[0]!;
  } finally {
    espiao.mockRestore();
  }
}

function indicesDoPlano(no: unknown): string[] {
  if (typeof no !== 'object' || no === null) return [];
  const nome = (no as { 'Index Name'?: string })['Index Name'];
  return [...(nome ? [nome] : []), ...Object.values(no).flatMap(indicesDoPlano)];
}

describe('CA-74 índice espacial', () => {
  test.for([2, 50])(
    'CA-74 com 10 mil anúncios, a lista no raio de %i km usa o índice espacial',
    { timeout: 120_000 },
    async (raio, { skip }) => {
      skip('pendente: CA-74');
      // Arrange
      const amb = await ambienteLimpo();
      await popularVolume(banco);
      // Act
      const { texto, valores } = await consultaDaLista(amb, { ponto: BASE, raio });
      const { rows } = await banco.query<{ 'QUERY PLAN': unknown }>(`EXPLAIN (FORMAT JSON) ${texto}`, valores);
      // Assert
      const { rows: espaciais } = await banco.query<{ nome: string }>(
        `SELECT c.relname AS nome FROM pg_index i
           JOIN pg_class c ON c.oid = i.indexrelid JOIN pg_am a ON a.oid = c.relam
          WHERE i.indrelid = 'anuncio'::regclass AND a.amname = 'gist'`,
      );
      const usados = indicesDoPlano(rows[0]!['QUERY PLAN']);
      expect(usados.filter((nome) => espaciais.some((indice) => indice.nome === nome))).not.toEqual([]);
    },
  );
});
