import {
  anuncioPublicadoSchema,
  PARTE_DAS_FOTOS,
  PARTE_DOS_DADOS,
  type AnuncioPublicado,
} from '@lost-pets/contracts';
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
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { z } from 'zod';
import { ConferirOrigem, ExigirAceite, type PedidoComConta } from '../identidade/index.js';
import { Publicacao } from './publicar.js';
import { validarPublicacao } from './validar.js';

/** A parte dos dados chega como texto. */
const jsonSchema = z.string().transform((texto, contexto): unknown => {
  try {
    return JSON.parse(texto);
  } catch {
    contexto.addIssue({ code: 'custom', message: 'JSON inválido' });
    return z.NEVER;
  }
});

/** Aqui só se abre o envio: os campos são validados juntos com as fotos, em `validarPublicacao`. */
const envioSchema = z.object({ [PARTE_DOS_DADOS]: jsonSchema });

@Controller('anuncios')
// As guardas vêm antes de o corpo ser lido: quem não pode publicar não ocupa a memória com fotos.
@UseGuards(ConferirOrigem, ExigirAceite)
export class PublicarController {
  constructor(private readonly publicacao: Publicacao) {}

  @Post()
  @UseInterceptors(
    StandardSchemaSerializerInterceptor,
    // Arquivo de outra parte é descartado, como os campos fora do contrato.
    AnyFilesInterceptor({ fileFilter: (_pedido, { fieldname }, aceitar) => aceitar(null, fieldname === PARTE_DAS_FOTOS) }),
  )
  @SerializeOptions({ schema: anuncioPublicadoSchema })
  async publicar(
    @Req() { conta }: PedidoComConta,
    @Body({ schema: envioSchema, pipes: [new StandardSchemaValidationPipe()] })
    { dados }: z.infer<typeof envioSchema>,
    @UploadedFiles() fotos: { buffer: Buffer }[],
  ): Promise<AnuncioPublicado> {
    const id = await this.publicacao.publicar(
      conta.id,
      validarPublicacao(dados, fotos.length),
      fotos.map(({ buffer }) => buffer),
    );
    return { id };
  }
}
