import type { Distancia, OrigemDoPonto, Ponto } from '@lost-pets/contracts';
import { sql } from 'drizzle-orm';
import { anuncio } from './esquema.js';
import { pontoAproximado } from './ponto.js';

/** As colunas de que `distanciaPublica` precisa. Os metros e a origem não saem da API (CA-71). */
export const colunasDaDistancia = (ponto?: Ponto) => ({
  metros: ponto
    ? sql<number | null>`ST_Distance(${anuncio.localizacaoAproximada}::geography, ${pontoAproximado(ponto)}::geography)`
    : sql<number | null>`null`,
  origemDoPonto: anuncio.origemDoPonto,
});

/** Ausente sem ponto de partida. */
export function distanciaPublica(metros: number | null, origemDoPonto: OrigemDoPonto): Distancia | undefined {
  if (metros === null) return undefined;
  if (origemDoPonto === 'cidade') return { forma: 'centro_da_cidade' };
  // Antes de arredondar: 1,9 km é "abaixo de 2".
  return metros < 2000 ? { forma: 'abaixo_de_2_km' } : { forma: 'quilometros', quilometros: Math.round(metros / 1000) };
}
