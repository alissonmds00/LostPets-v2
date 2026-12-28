// A tabela pequena de CEPs dos testes. Separada de `cep.ts` porque o `banco-descartavel.ts` roda fora dos testes.
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { carregarCeps } from '../../src/localizacao/carregar.js';

/**
 * A tabela pequena dos testes: CEP, cidade e ponto (3 casas). Os pontos da divisa são escolhidos para o
 * arredondamento mudar qual é o mais próximo (CA-61).
 */
export const CEPS = {
  salvador: { cep: '40020000', ibge: 2927408, uf: 'BA', cidade: 'Salvador', latitude: -12.973, longitude: -38.513 },
  saoPaulo: { cep: '01001000', ibge: 3550308, uf: 'SP', cidade: 'São Paulo', latitude: -23.55, longitude: -46.634 },
  divisaDeSalvador: { cep: '41650000', ibge: 2927408, uf: 'BA', cidade: 'Salvador', latitude: -12.91, longitude: -38.34 },
  divisaDeLauro: { cep: '42700000', ibge: 2919207, uf: 'BA', cidade: 'Lauro de Freitas', latitude: -12.898, longitude: -38.34 },
  noronha: { cep: '53990000', ibge: 2605459, uf: 'PE', cidade: 'Fernando de Noronha', latitude: -3.841, longitude: -32.411 },
} as const;

/** O centro de cada cidade, sempre diferente do ponto dos CEPs dela. */
export const CENTROS = {
  salvador: { ibge: 2927408, uf: 'BA', cidade: 'Salvador', latitude: -12.938, longitude: -38.461 },
  saoPaulo: { ibge: 3550308, uf: 'SP', cidade: 'São Paulo', latitude: -23.568, longitude: -46.646 },
  lauro: { ibge: 2919207, uf: 'BA', cidade: 'Lauro de Freitas', latitude: -12.866, longitude: -38.326 },
  noronha: { ibge: 2605459, uf: 'PE', cidade: 'Fernando de Noronha', latitude: -3.854, longitude: -32.424 },
  feira: { ibge: 2910800, uf: 'BA', cidade: 'Feira de Santana', latitude: -12.256, longitude: -38.959 },
} as const;

/** Pelo próprio comando de carga, a partir de arquivos no formato dos versionados. */
export async function carregarTabelaPequena(
  urlDoBanco: string,
  ceps: readonly (typeof CEPS)[keyof typeof CEPS][] = Object.values(CEPS),
): Promise<void> {
  const pasta = await mkdtemp(join(tmpdir(), 'ceps-'));
  const gravar = (arquivo: string, linhas: (string | number)[][]) =>
    writeFile(join(pasta, arquivo), gzipSync(['cabecalho', ...linhas.map((linha) => linha.join(';')), ''].join('\n')));
  try {
    await gravar('ceps.csv.gz', ceps.map((c) => [c.cep, c.ibge, c.latitude, c.longitude]));
    await gravar('cidades.csv.gz', Object.values(CENTROS).map((c) => [c.ibge, c.uf, c.cidade, c.latitude, c.longitude]));
    await carregarCeps(urlDoBanco, pasta);
  } finally {
    await rm(pasta, { recursive: true });
  }
}
