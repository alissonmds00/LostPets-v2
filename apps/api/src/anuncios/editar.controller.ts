import { anuncioPublicadoSchema, type AnuncioPublicado } from '@lost-pets/contracts';
import {
  Body,
  Controller,
  Put,
  Req,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { z } from 'zod';
import { ConferirOrigem, ExigirAceite } from '../identidade/index.js';
import { Edicao } from './editar.js';
import { ExigirEditavel, type PedidoDeEdicao } from './editavel.js';
import { envioSchema, LerEnvio, type FotoRecebida } from './ler-envio.js';
import { validarEdicao } from './validar.js';

@Controller('conta/anuncios')
// Antes de o corpo ser lido, e nesta ordem: sessão, aceite, origem e o anúncio.
@UseGuards(ExigirAceite, ConferirOrigem, ExigirEditavel)
export class EditarController {
  constructor(private readonly edicao: Edicao) {}

  @Put(':id')
  @UseInterceptors(StandardSchemaSerializerInterceptor, LerEnvio)
  @SerializeOptions({ schema: anuncioPublicadoSchema })
  async editar(
    @Req() { conta, anuncio, gastoNoBancoMs, id: codigoDaRequisicao }: PedidoDeEdicao,
    @Body({ schema: envioSchema, pipes: [new StandardSchemaValidationPipe()] })
    { dados }: z.infer<typeof envioSchema>,
    @UploadedFiles() fotos: FotoRecebida[],
  ): Promise<AnuncioPublicado> {
    await this.edicao.editar(
      anuncio.id,
      conta.id,
      validarEdicao(dados, fotos.length, anuncio),
      fotos.map(({ buffer }) => buffer),
      { codigoDaRequisicao, gastoNoBancoMs },
    );
    return { id: anuncio.id };
  }
}
