import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, sql } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { CONFIG, type Config } from '../config.js';
import { codificarCursor, depoisDaPosicao, publicadoEmExato, type Posicao } from './cursor.js';
import { podeEditar, podeEncerrar } from './editavel.js';
import { anuncio } from './esquema.js';
import { fotoPrincipalDoAnuncio, urlDaFoto } from './foto.js';

@Injectable()
export class PropriosAnunciosConsulta {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  /** Os da conta, em qualquer estado, do mais recente para o mais antigo, uma parte por vez (CA-75). */
  async listar(contaId: string, limite: number, depoisDe?: Posicao) {
    const fotoPrincipal = fotoPrincipalDoAnuncio(this.banco);

    // As colunas são citadas uma a uma para a coordenada nunca sair do banco.
    const linhas = await this.banco
      .select({
        id: anuncio.id,
        tipo: anuncio.tipo,
        titulo: anuncio.titulo,
        especie: anuncio.especie,
        cidade: anuncio.cidade,
        uf: anuncio.uf,
        publicadoEm: anuncio.publicadoEm,
        publicadoEmExato,
        estado: anuncio.estado,
        desfecho: anuncio.desfecho,
        encerradoEm: anuncio.encerradoEm,
        chaveDaFoto: fotoPrincipal.chave,
      })
      .from(anuncio)
      .innerJoinLateral(fotoPrincipal, sql`true`)
      .where(and(eq(anuncio.contaId, contaId), depoisDe && depoisDaPosicao(depoisDe)))
      .orderBy(desc(anuncio.publicadoEm), desc(anuncio.id))
      // Um a mais diz se há parte seguinte, sem outra consulta.
      .limit(limite + 1);

    const parte = linhas.slice(0, limite);
    const ultima = linhas.length > limite ? parte.at(-1) : undefined;

    return {
      itens: parte.map(({ chaveDaFoto, publicadoEm, publicadoEmExato: _, desfecho, encerradoEm, ...linha }) => ({
        ...linha,
        fotoPrincipal: urlDaFoto(this.config.FOTOS_URL_BASE, chaveDaFoto),
        publicadoEm: publicadoEm.toISOString(),
        podeEditar: podeEditar(linha.estado),
        podeEncerrar: podeEncerrar(linha.estado),
        desfecho: desfecho ?? undefined,
        encerradoEm: encerradoEm?.toISOString(),
      })),
      proximoCursor: ultima && codificarCursor({ publicadoEm: ultima.publicadoEmExato, id: ultima.id }),
    };
  }
}
