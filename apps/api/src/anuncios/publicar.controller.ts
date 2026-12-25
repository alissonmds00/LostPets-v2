import { anuncioPublicadoSchema, type AnuncioPublicado } from '@lost-pets/contracts';
import {
  Body,
  Controller,
  Post,
  Req,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import type { z } from 'zod';
import { ConferirOrigem, ExigirAceite, type PedidoComConta } from '../identidade/index.js';
import { envioSchema, LerEnvio, type FotoRecebida } from './ler-envio.js';
import { Publicacao } from './publicar.js';
import { validarPublicacao } from './validar.js';

@Controller('anuncios')
// As guardas vêm antes de o corpo ser lido: quem não pode publicar não ocupa a memória com fotos.
@UseGuards(ConferirOrigem, ExigirAceite)
export class PublicarController {
  constructor(private readonly publicacao: Publicacao) {}

  @Post()
  @UseInterceptors(StandardSchemaSerializerInterceptor, LerEnvio)
  @SerializeOptions({ schema: anuncioPublicadoSchema })
  async publicar(
    @Req() { conta, id: codigoDaRequisicao }: PedidoComConta,
    @Body({ schema: envioSchema, pipes: [new StandardSchemaValidationPipe()] })
    { dados }: z.infer<typeof envioSchema>,
    @UploadedFiles() fotos: FotoRecebida[],
  ): Promise<AnuncioPublicado> {
    const id = await this.publicacao.publicar(
      conta.id,
      validarPublicacao(dados, fotos.length),
      fotos.map(({ buffer }) => buffer),
      codigoDaRequisicao,
    );
    return { id };
  }
}
