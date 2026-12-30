import type { Ponto, Raio, Tipo } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, sql } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { CONFIG, type Config } from '../config.js';
import { codificarCursor, type Posicao } from './cursor.js';
import { colunasDaDistancia, distanciaPublica } from './distancia.js';
import { anuncio, anuncioFoto } from './esquema.js';
import { urlDaFoto } from './foto.js';
import { pontoAproximado } from './ponto.js';

@Injectable()
export class ListaConsulta {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  /** Uma parte da lista: a primeira ou, com `depoisDe`, a que segue essa posição. */
  async listar(
    limite: number,
    { tipo, ponto, raio, depoisDe }: { tipo?: Tipo; ponto?: Ponto; raio?: Raio; depoisDe?: Posicao } = {},
  ) {
    const fotoPrincipal = this.banco
      .select({ chave: anuncioFoto.chave })
      .from(anuncioFoto)
      .where(eq(anuncioFoto.anuncioId, anuncio.id))
      .orderBy(anuncioFoto.ordem)
      .limit(1)
      .as('foto_principal');

    // As colunas são citadas uma a uma para a coordenada nunca sair do banco.
    const linhas = await this.banco
      .select({
        id: anuncio.id,
        tipo: anuncio.tipo,
        titulo: anuncio.titulo,
        especie: anuncio.especie,
        bairro: anuncio.bairro,
        cidade: anuncio.cidade,
        uf: anuncio.uf,
        dataDoOcorrido: anuncio.dataDoOcorrido,
        publicadoEm: anuncio.publicadoEm,
        publicadoEmExato: sql<string>`to_char(${anuncio.publicadoEm} at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`,
        chaveDaFoto: fotoPrincipal.chave,
        ...colunasDaDistancia(ponto),
      })
      .from(anuncio)
      .innerJoinLateral(fotoPrincipal, sql`true`)
      .where(
        and(
          eq(anuncio.estado, 'ativo'),
          tipo && eq(anuncio.tipo, tipo),
          // Em metros sobre a superfície: em graus, o alcance mudaria com a latitude (CA-64).
          ponto &&
            raio &&
            sql`ST_DWithin(${anuncio.localizacaoAproximada}::geography, ${pontoAproximado(ponto)}::geography, ${raio * 1000})`,
          // Compara pela posição, e não pelo item: ele pode ter deixado de ser Ativo (CA-03).
          depoisDe &&
            sql`(${anuncio.publicadoEm}, ${anuncio.id}) < (${depoisDe.publicadoEm}::timestamptz, ${depoisDe.id}::uuid)`,
        ),
      )
      .orderBy(desc(anuncio.publicadoEm), desc(anuncio.id))
      // Um a mais diz se há parte seguinte, sem outra consulta.
      .limit(limite + 1);

    const parte = linhas.slice(0, limite);
    const ultima = linhas.length > limite ? parte.at(-1) : undefined;

    return {
      itens: parte.map(({ chaveDaFoto, dataDoOcorrido, publicadoEm, publicadoEmExato: _, metros, origemDoPonto, ...linha }) => ({
        ...linha,
        fotoPrincipal: urlDaFoto(this.config.FOTOS_URL_BASE, chaveDaFoto),
        dataDoOcorrido: dataDoOcorrido ?? undefined,
        publicadoEm: publicadoEm?.toISOString(),
        distancia: distanciaPublica(metros, origemDoPonto),
      })),
      proximoCursor: ultima && codificarCursor({ publicadoEm: ultima.publicadoEmExato, id: ultima.id }),
    };
  }
}
