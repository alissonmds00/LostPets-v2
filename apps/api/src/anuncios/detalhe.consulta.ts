import { idDoAnuncioSchema, type DetalheDoAnuncio, type Ponto } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { CONFIG, type Config } from '../config.js';
import { colunasDaDistancia, distanciaPublica } from './distancia.js';
import { anuncio, anuncioFoto } from './esquema.js';
import { urlDaFoto } from './foto.js';

@Injectable()
export class DetalheConsulta {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  /** `undefined` para id malformado, inexistente ou de anúncio não Ativo: quem chama não os distingue. */
  async buscar(id: string, ponto?: Ponto) {
    // Um id fora do formato nem chega ao banco, que o recusaria com erro.
    if (!idDoAnuncioSchema.safeParse(id).success) return undefined;

    // As colunas são citadas uma a uma para a coordenada nunca sair do banco.
    const [encontrado] = await this.banco
      .select({
        id: anuncio.id,
        tipo: anuncio.tipo,
        titulo: anuncio.titulo,
        descricao: anuncio.descricao,
        especie: anuncio.especie,
        nome: anuncio.nome,
        sexo: anuncio.sexo,
        porte: anuncio.porte,
        cor: anuncio.cor,
        pontoDeReferencia: anuncio.pontoDeReferencia,
        bairro: anuncio.bairro,
        cidade: anuncio.cidade,
        uf: anuncio.uf,
        dataDoOcorrido: anuncio.dataDoOcorrido,
        publicadoEm: anuncio.publicadoEm,
        ...colunasDaDistancia(ponto),
      })
      .from(anuncio)
      .where(and(eq(anuncio.id, id), eq(anuncio.estado, 'ativo')));
    if (!encontrado) return undefined;
    const { metros, origemDoPonto, ...linha } = encontrado;

    const fotos = await this.banco
      .select({ chave: anuncioFoto.chave, verificacao: anuncioFoto.verificacao })
      .from(anuncioFoto)
      .where(eq(anuncioFoto.anuncioId, id))
      .orderBy(asc(anuncioFoto.ordem));

    // Coluna vazia fica fora da resposta (CA-07).
    const informados = Object.fromEntries(Object.entries(linha).filter(([, valor]) => valor !== null));
    return {
      ...(informados as Partial<DetalheDoAnuncio>),
      publicadoEm: linha.publicadoEm?.toISOString(),
      distancia: distanciaPublica(metros, origemDoPonto),
      fotos: fotos.map(({ chave, verificacao }) => ({
        url: urlDaFoto(this.config.FOTOS_URL_BASE, chave),
        coberta: verificacao === 'coberta',
      })),
    };
  }
}
