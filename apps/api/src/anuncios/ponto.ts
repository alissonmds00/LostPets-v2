import type { DadosDaPublicacao, parametrosDoPontoSchema, Ponto } from '@lost-pets/contracts';
import { sql, type SQL } from 'drizzle-orm';
import type { z } from 'zod';
import { CamposRecusados, Recusa } from '../erros/recusa.js';
import { aproximar, ficaNoBrasil, type Ceps } from '../localizacao/index.js';

/** O ponto de partida de uma busca. Recusa o que vem pela metade ou de fora do Brasil (CA-66). */
export function pontoRecebido({ latitude, longitude }: z.infer<typeof parametrosDoPontoSchema>): Ponto | undefined {
  if (latitude === undefined && longitude === undefined) return undefined;
  if (latitude === undefined) throw new CamposRecusados(['latitude']);
  if (longitude === undefined) throw new CamposRecusados(['longitude']);
  if (!ficaNoBrasil({ latitude, longitude })) throw new Recusa('ponto_fora_do_brasil');
  return { latitude, longitude };
}

/** O que vai para a coluna e para a busca: só o ponto aproximado (ADR-0002). O Drizzle não manda o SRID, e a coluna o exige. */
export function pontoAproximado(recebido: Ponto): SQL {
  const { latitude, longitude } = aproximar(recebido);
  return sql`ST_SetSRID(ST_MakePoint(${longitude}::float8, ${latitude}::float8), 4326)`;
}

/**
 * As colunas do lugar, conforme a origem. Com o CEP, a cidade e o ponto são os da tabela (CA-54); com a cidade, o ponto
 * é o centro dela (CA-56).
 */
export async function colunasDoLocal(ceps: Ceps, { localizacao, uf, cidade }: Pick<DadosDaPublicacao, 'localizacao' | 'uf' | 'cidade'>) {
  if (localizacao.origem === 'aparelho') {
    // `validar` já exigiu as duas.
    return { uf: uf!, cidade: cidade!, localizacaoAproximada: pontoAproximado(localizacao), origemDoPonto: localizacao.origem };
  }
  if (localizacao.origem === 'cidade') {
    const centro = await ceps.centro(uf!, cidade!);
    if (!centro) throw new CamposRecusados(['cidade']);
    return {
      uf: uf!,
      cidade: cidade!,
      localizacaoAproximada: pontoAproximado({ latitude: centro.y, longitude: centro.x }),
      origemDoPonto: localizacao.origem,
    };
  }
  const encontrado = await ceps.buscar(localizacao.cep);
  if (!encontrado) throw new Recusa('cep_fora_da_tabela');
  const { x: longitude, y: latitude } = encontrado.ponto;
  return {
    uf: encontrado.uf,
    cidade: encontrado.cidade,
    localizacaoAproximada: pontoAproximado({ latitude, longitude }),
    origemDoPonto: localizacao.origem,
  };
}
