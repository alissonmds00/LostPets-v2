import type { DadosDaPublicacao } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { aproximar } from '../localizacao/index.js';
import { anuncio, anuncioContato, anuncioFoto, type Estado } from './esquema.js';
import { Fotos } from './fotos.js';
import type { FotoRecebida } from './ler-envio.js';

/** O único ponto que escolhe o estado de um anúncio novo: `moderacao-fotos` o troca por Em análise. */
const ESTADO_INICIAL: Estado = 'ativo';

@Injectable()
export class Publicacao {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    private readonly fotos: Fotos,
  ) {}

  /** Devolve o id do anúncio. */
  async publicar(contaId: string, dados: DadosDaPublicacao, arquivos: FotoRecebida['buffer'][]): Promise<string> {
    const { latitude, longitude } = aproximar(dados.localizacao);
    // As fotos vão antes: nenhum anúncio gravado aponta para um arquivo que não existe.
    const chaves = await this.fotos.guardar(arquivos);

    return this.banco.transaction(async (transacao) => {
      // As colunas são citadas uma a uma: o ponto recebido e o contato não podem ir junto.
      const [gravado] = await transacao
        .insert(anuncio)
        .values({
          contaId,
          estado: ESTADO_INICIAL,
          publicadoEm: new Date(),
          tipo: dados.tipo,
          titulo: dados.titulo,
          descricao: dados.descricao,
          especie: dados.especie,
          nome: dados.nome,
          sexo: dados.sexo,
          porte: dados.porte,
          cor: dados.cor,
          pontoDeReferencia: dados.pontoDeReferencia,
          bairro: dados.bairro,
          cidade: dados.cidade,
          uf: dados.uf,
          // O Drizzle não manda o SRID, e a coluna o exige.
          localizacaoAproximada: sql`ST_SetSRID(ST_MakePoint(${longitude}::float8, ${latitude}::float8), 4326)`,
          dataDoOcorrido: dados.dataDoOcorrido,
        })
        .returning({ id: anuncio.id });
      const anuncioId = gravado!.id;

      await transacao.insert(anuncioFoto).values(chaves.map((chave, i) => ({ anuncioId, ordem: i + 1, chave })));
      await transacao
        .insert(anuncioContato)
        .values({ anuncioId, nome: dados.contato.nome, whatsapp: dados.contato.whatsapp });
      return anuncioId;
    });
  }
}
