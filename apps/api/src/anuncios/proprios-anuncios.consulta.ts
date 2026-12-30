import { Inject, Injectable } from '@nestjs/common';
import { desc, eq, sql } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { CONFIG, type Config } from '../config.js';
import { podeEditar, podeEncerrar } from './editavel.js';
import { anuncio } from './esquema.js';
import { fotoPrincipalDoAnuncio, urlDaFoto } from './foto.js';

const POR_PARTE = 20;

@Injectable()
export class PropriosAnunciosConsulta {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  /** Os da conta, em qualquer estado, do mais recente para o mais antigo (CA-75). */
  async listar(contaId: string) {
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
        estado: anuncio.estado,
        desfecho: anuncio.desfecho,
        encerradoEm: anuncio.encerradoEm,
        chaveDaFoto: fotoPrincipal.chave,
      })
      .from(anuncio)
      .innerJoinLateral(fotoPrincipal, sql`true`)
      .where(eq(anuncio.contaId, contaId))
      .orderBy(desc(anuncio.publicadoEm), desc(anuncio.id))
      .limit(POR_PARTE);

    return {
      itens: linhas.map(({ chaveDaFoto, publicadoEm, desfecho, encerradoEm, ...linha }) => ({
        ...linha,
        fotoPrincipal: urlDaFoto(this.config.FOTOS_URL_BASE, chaveDaFoto),
        publicadoEm: publicadoEm.toISOString(),
        podeEditar: podeEditar(linha.estado),
        podeEncerrar: podeEncerrar(linha.estado),
        desfecho: desfecho ?? undefined,
        encerradoEm: encerradoEm?.toISOString(),
      })),
    };
  }
}
