import type { PaginaDaFila } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { and, asc, count, eq, sql } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { CONFIG, type Config } from '../config.js';
import { codificarCursor, instanteExato, type Posicao } from './cursor.js';
import { anuncio, anuncioFoto, type Verificacao } from './esquema.js';
import { urlDaFoto } from './foto.js';

/** Sem foto retida, o anúncio só entra na fila depois deste tempo sem resultado (CA-101). */
const ESPERA_PELO_RESULTADO_MS = 10 * 60_000;

/** O banco aceita um Em análise sem a data, como o dos exemplos: vale a da publicação. */
const desde = sql`coalesce(${anuncio.emAnaliseDesde}, ${anuncio.publicadoEm})`;

@Injectable()
export class FilaDeModeracaoConsulta {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  /** Do que espera há mais tempo para o mais recente, uma parte por vez. */
  async listar(limite: number, depoisDe?: Posicao): Promise<PaginaDaFila> {
    const fotos = this.fotosDoAnuncio();

    // As colunas são citadas uma a uma para a coordenada nunca sair do banco.
    const linhas = await this.banco
      .select({
        id: anuncio.id,
        tipo: anuncio.tipo,
        titulo: anuncio.titulo,
        descricao: anuncio.descricao,
        nome: anuncio.nome,
        cor: anuncio.cor,
        pontoDeReferencia: anuncio.pontoDeReferencia,
        bairro: anuncio.bairro,
        cidade: anuncio.cidade,
        uf: anuncio.uf,
        emAnaliseDesde: instanteExato(desde),
        fotos: fotos.lista,
        temRetida: fotos.temRetida,
      })
      .from(anuncio)
      .innerJoinLateral(fotos, sql`true`)
      .where(
        and(
          this.naFila(fotos),
          depoisDe && sql`(${desde}, ${anuncio.id}) > (${depoisDe.instante}::timestamptz, ${depoisDe.id}::uuid)`,
        ),
      )
      .orderBy(asc(desde), asc(anuncio.id))
      // Um a mais diz se há parte seguinte, sem outra consulta.
      .limit(limite + 1);

    const parte = linhas.slice(0, limite);
    const ultima = linhas.length > limite ? parte.at(-1) : undefined;

    return {
      itens: parte.map(({ nome, cor, pontoDeReferencia, fotos, temRetida, ...linha }) => ({
        ...linha,
        nome: nome ?? undefined,
        cor: cor ?? undefined,
        pontoDeReferencia: pontoDeReferencia ?? undefined,
        fotos: fotos.map(({ chave, ...foto }) => ({ ...foto, url: urlDaFoto(this.config.FOTOS_URL_BASE, chave) })),
        motivo: temRetida ? 'foto_retida' : 'verificacao_atrasada',
      })),
      proximoCursor: ultima && codificarCursor({ instante: ultima.emAnaliseDesde, id: ultima.id }),
    };
  }

  async contar(): Promise<number> {
    const fotos = this.fotosDoAnuncio();
    const [total] = await this.banco
      .select({ quantidade: count() })
      .from(anuncio)
      .innerJoinLateral(fotos, sql`true`)
      .where(this.naFila(fotos));
    return total!.quantidade;
  }

  /** Lidas junto com o anúncio, para o motivo e as fotos serem do mesmo instante. */
  private fotosDoAnuncio() {
    const { id, chave, verificacao, ordem } = anuncioFoto;
    return this.banco
      .select({
        lista: sql<
          { id: string; chave: string; verificacao: Verificacao }[]
        >`json_agg(json_build_object('id', ${id}, 'chave', ${chave}, 'verificacao', ${verificacao}) order by ${ordem})`.as('lista'),
        temRetida: sql<boolean>`bool_or(${verificacao} = 'retida')`.as('tem_retida'),
        temPendente: sql<boolean>`bool_or(${verificacao} = 'pendente')`.as('tem_pendente'),
      })
      .from(anuncioFoto)
      .where(eq(anuncioFoto.anuncioId, anuncio.id))
      .as('fotos_do_anuncio');
  }

  private naFila({ temRetida, temPendente }: ReturnType<FilaDeModeracaoConsulta['fotosDoAnuncio']>) {
    const atrasadaDesde = new Date(Date.now() - ESPERA_PELO_RESULTADO_MS).toISOString();
    return and(
      // O encerrado e o suspenso podem guardar a data de quando estavam Em análise.
      eq(anuncio.estado, 'em_analise'),
      sql`(${temRetida} or (${temPendente} and ${desde} <= ${atrasadaDesde}::timestamptz))`,
    );
  }
}
