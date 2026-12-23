import { Inject, Injectable } from '@nestjs/common';
import { desc, eq, sql } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { CONFIG, type Config } from '../config.js';
import { anuncio, anuncioFoto } from './esquema.js';
import { urlDaFoto } from './foto.js';

const LIMITE = 20;

@Injectable()
export class ListaConsulta {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  async listar() {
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
        chaveDaFoto: fotoPrincipal.chave,
      })
      .from(anuncio)
      .innerJoinLateral(fotoPrincipal, sql`true`)
      .where(eq(anuncio.estado, 'ativo'))
      .orderBy(desc(anuncio.publicadoEm), desc(anuncio.id))
      .limit(LIMITE);

    return {
      itens: linhas.map(({ chaveDaFoto, dataDoOcorrido, publicadoEm, ...linha }) => ({
        ...linha,
        fotoPrincipal: urlDaFoto(this.config.FOTOS_URL_BASE, chaveDaFoto),
        dataDoOcorrido: dataDoOcorrido ?? undefined,
        publicadoEm: publicadoEm?.toISOString(),
      })),
    };
  }
}
