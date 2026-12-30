import { idDoAnuncioSchema, type ProprioAnuncio } from '@lost-pets/contracts';
import { Inject, Injectable } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import { BANCO, type Banco } from '../banco/banco.module.js';
import { CONFIG, type Config } from '../config.js';
import { Recusa } from '../erros/recusa.js';
import { podeEditar } from './editavel.js';
import { anuncio, anuncioContato, anuncioFoto } from './esquema.js';
import { urlDaFoto } from './foto.js';

@Injectable()
export class ProprioAnuncioConsulta {
  constructor(
    @Inject(BANCO) private readonly banco: Banco,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  /**
   * `undefined` para id malformado ou inexistente. Recusa o anúncio de outra conta ou sem dono, sem exceção para
   * administrador (CA-48).
   */
  async buscar(id: string, contaId: string) {
    if (!idDoAnuncioSchema.safeParse(id).success) return undefined;

    // As colunas são citadas uma a uma para a coordenada nunca sair do banco.
    const [linha] = await this.banco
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
        estado: anuncio.estado,
        origemDoPonto: anuncio.origemDoPonto,
        contaId: anuncio.contaId,
        desfecho: anuncio.desfecho,
        encerradoEm: anuncio.encerradoEm,
      })
      .from(anuncio)
      .where(eq(anuncio.id, id));
    if (!linha) return undefined;
    // Antes de ler o contato: o de um anúncio alheio nem sai do banco.
    if (linha.contaId !== contaId) throw new Recusa('anuncio_de_outra_conta');

    const [contato] = await this.banco
      .select({ nome: anuncioContato.nome, whatsapp: anuncioContato.whatsapp })
      .from(anuncioContato)
      .where(eq(anuncioContato.anuncioId, id));
    const fotos = await this.banco
      .select({ id: anuncioFoto.id, chave: anuncioFoto.chave })
      .from(anuncioFoto)
      .where(eq(anuncioFoto.anuncioId, id))
      .orderBy(asc(anuncioFoto.ordem));

    // Coluna vazia fica fora da resposta, como no detalhe (CA-07).
    const informados = Object.fromEntries(Object.entries(linha).filter(([, valor]) => valor !== null));
    return {
      ...(informados as Partial<ProprioAnuncio>),
      publicadoEm: linha.publicadoEm.toISOString(),
      encerradoEm: linha.encerradoEm?.toISOString(),
      contato,
      fotos: fotos.map(({ id: fotoId, chave }) => ({ id: fotoId, url: urlDaFoto(this.config.FOTOS_URL_BASE, chave) })),
      podeEditar: podeEditar(linha.estado),
    };
  }
}
