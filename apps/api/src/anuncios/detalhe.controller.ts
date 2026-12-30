import { detalheDoAnuncioSchema, parametrosDoPontoSchema } from '@lost-pets/contracts';
import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Query,
  SerializeOptions,
  StandardSchemaSerializerInterceptor,
  StandardSchemaValidationPipe,
  UseInterceptors,
} from '@nestjs/common';
import type { z } from 'zod';
import { DetalheConsulta } from './detalhe.consulta.js';
import { pontoRecebido } from './ponto.js';

@Controller('anuncios')
export class DetalheController {
  constructor(private readonly consulta: DetalheConsulta) {}

  // O esquema também é a lista do que pode sair: campo não declarado é descartado.
  @Get(':id')
  @UseInterceptors(StandardSchemaSerializerInterceptor)
  @SerializeOptions({ schema: detalheDoAnuncioSchema })
  async detalhar(
    @Param('id') id: string,
    @Query({ schema: parametrosDoPontoSchema, pipes: [new StandardSchemaValidationPipe()] })
    ponto: z.infer<typeof parametrosDoPontoSchema>,
  ) {
    const anuncio = await this.consulta.buscar(id, pontoRecebido(ponto));
    if (!anuncio) throw new NotFoundException();
    return anuncio;
  }
}
